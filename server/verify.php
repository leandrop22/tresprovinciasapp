<?php
ini_set("display_errors", 0); // Desactivar la visualización de errores en la salida
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", "/tmp/php-error.log"); // Ruta al archivo de log de errores
error_reporting(E_ALL); // Reportar todos los errores

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';


// Configurar respuesta JSON
header('Content-Type: application/json');

try {
    error_log("verify.php: Petición recibida.");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        error_log("verify.php: Método no permitido: " . $_SERVER['REQUEST_METHOD']);
        throw new Exception('Método no permitido');
    }
    
    $raw = file_get_contents('php://input');                         
    $input = json_decode($raw, true);

    if (!$input) {
        if (!isset($_COOKIE['session_token'])) {
            error_log("verify.php: Datos inválidos o JSON vacío. Contenido recibido: " . $raw);
            throw new Exception('Datos inválidos');
        } else {
            $input = [];
        }
    }
    
    $userId = isset($input['userId']) ? trim($input['userId']) : '';
    $token  = isset($input['token'])  ? trim($input['token'])  : ''; 

    // Si no viene token en el body, intentar leer cookie session_token
    if (empty($token) && isset($_COOKIE['session_token'])) {
        $token = trim($_COOKIE['session_token']);
        error_log('verify.php: Token obtenido desde cookie session_token');
        $token_from_cookie = true;
    } else {
        $token_from_cookie = false;
    }
    
    error_log("verify.php: Datos recibidos - userId: " . $userId . " | token: " . ($token ? 'presente' : 'ausente') . " | desde cookie: " . ($token_from_cookie ? 'sí' : 'no')); 
    
    $db = new Database();
    $connection = $db->getConnection();
    error_log("verify.php: Conexión a la base de datos establecida.");

    /**
     * CAMINO 1: Verificar por token (Google / sesión cookie)
     */
    if (!empty($token)) { 
        // El token enviado por el cliente es el valor en texto; en DB guardamos su hash (sha256)
        $tokenHash = hash('sha256', $token);

        $sqlTok = "SELECT Id, nombre, estado_activacion, perfil, mail
                   FROM Vendedores
                   WHERE reset_token = ? AND token_expires > NOW()
                   LIMIT 1";
        $stmtTok = $connection->prepare($sqlTok);
        if (!$stmtTok) {
            error_log("verify.php: Error preparando consulta por token: " . $connection->error);
            throw new Exception('Error en la preparación de la consulta (token)');
        }
    $stmtTok->bind_param("s", $tokenHash);
        $stmtTok->execute();
        $stmtTok->bind_result($id, $nombre, $estado_activacion, $perfil, $mail);
        $stmtTok->store_result();

        if ($stmtTok->num_rows === 1) {
            $stmtTok->fetch();

            if ((int)$estado_activacion !== 1) {
                error_log("verify.php: Usuario no aprobado (estado: " . $estado_activacion . "): " . $id);
                throw new Exception('Su cuenta está pendiente de aprobación');
            }

            // Lógica de la cookie (Secure flag)
            $appScheme = parse_url(APP_URL, PHP_URL_SCHEME) ?: '';
            $isSecure = ($appScheme === 'https') || (isset($_SERVER['HTTP_HOST']) && !in_array($_SERVER['HTTP_HOST'], ['localhost', '127.0.0.1']));
            $cookieDomain = (strpos(APP_URL, 'localhost') !== false || strpos(APP_URL, '127.0.0.1') !== false) ? '' : '.tresprovinciassa.com.ar'; 

            // Si el token vino por body (Google/recuperación) lo invalidamos y generamos uno de sesión.
            if (empty($token_from_cookie)) {
                $sqlClear = "UPDATE Vendedores SET reset_token = NULL, token_expires = NULL WHERE Id = ?";
                $stmtClr = $connection->prepare($sqlClear);
                if ($stmtClr) {
                    $stmtClr->bind_param("i", $id);
                    $stmtClr->execute();
                    $stmtClr->close();
                } else {
                    error_log("verify.php: No se pudo preparar invalidación de token: " . $connection->error);
                }
                
                // Generar NUEVO token de sesión para la cookie
                $sessionToken = bin2hex(random_bytes(32));
                $sessionTokenHash = hash('sha256', $sessionToken);
                $newExp = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');
                
                // Guardar nuevo token de sesión en reset_token y token_expires
                $sqlSetSession = "UPDATE Vendedores SET reset_token = ?, token_expires = ? WHERE Id = ?";
                $stmtSetSession = $connection->prepare($sqlSetSession);
                if ($stmtSetSession) {
                    $stmtSetSession->bind_param("ssi", $sessionTokenHash, $newExp, $id);
                    $stmtSetSession->execute();
                    $stmtSetSession->close();
                    
                    // Enviar nueva cookie de sesión HttpOnly
                    @setcookie('session_token', $sessionToken, [
                        'expires' => time() + 3600, 
                        'path' => '/', 
                        'domain' => $cookieDomain,
                        'secure' => $isSecure, 
                        'httponly' => true, 
                        'samesite' => 'Lax'
                    ]);
                } else {
                    error_log("verify.php: No se pudo preparar actualización de token de sesión: " . $connection->error);
                }
            } else {
                // Si vino desde cookie (session), lo extendemos 1 hora más
                $newExp = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');
                $sqlExtend = "UPDATE Vendedores SET token_expires = ? WHERE Id = ?";
                $stmtExt = $connection->prepare($sqlExtend);
                if ($stmtExt) {
                    $stmtExt->bind_param("si", $newExp, $id);
                    $stmtExt->execute();
                    $stmtExt->close();
                } else {
                    error_log("verify.php: No se pudo preparar extensión de expiración: " . $connection->error);
                }
                
                // Refrescar cookie de sesión (Max-Age 3600)
                if (isset($_COOKIE['session_token'])) {
                    @setcookie('session_token', $_COOKIE['session_token'], [
                        'expires' => time() + 3600, 
                        'path' => '/', 
                        'domain' => $cookieDomain,
                        'secure' => $isSecure, 
                        'httponly' => true, 
                        'samesite' => 'Lax'
                    ]);
                }
            }

            $response = [
                'success' => true,
                'message' => 'Usuario válido (token)',
                'user' => [
                    'id'     => $id,
                    'nombre' => $nombre,
                    'perfil' => $perfil,
                    'mail'   => $mail
                ]
            ];
            error_log("verify.php: Verificación por token exitosa para Id: " . $id);
            echo json_encode($response);
            exit; 
        } else {
            error_log("verify.php: Token inválido o vencido");
            $response = ['success' => false, 'message' => 'Token inválido o vencido'];
            echo json_encode($response);
            exit;
        }
    }

    /**
     * CAMINO 2: Verificar por userId (flujo clásico - si se usa localStorage)
     */
    if (empty($userId)) {
        error_log("verify.php: ID de usuario requerido.");
        throw new Exception('ID de usuario requerido');
    }

    $sql = "SELECT Id, nombre, estado_activacion, perfil, mail FROM Vendedores WHERE Id = ?";
    $stmt = $connection->prepare($sql);

    if (!$stmt) {
        error_log("verify.php: Error en la preparación de la consulta: " . $connection->error);
        throw new Exception('Error en la preparación de la consulta');
    }

    $stmt->bind_param("s", $userId);
    $stmt->execute();

    $stmt->bind_result($id, $nombre, $estado_activacion, $perfil, $mail);
    $stmt->store_result();

    if ($stmt->num_rows === 1) {
        $stmt->fetch();
        $user = [
            'Id'     => $id,
            'nombre' => $nombre,
            'estado_activacion' => $estado_activacion,
            'perfil' => $perfil,
            'mail'   => $mail
        ];

        if ((int)$user['estado_activacion'] !== 1) {
            error_log("verify.php: Usuario no aprobado (estado: " . $user['estado_activacion'] . "): " . $userId);
            throw new Exception('Su cuenta está pendiente de aprobación');
        }
        
        $response = [
            'success' => true,
            'message' => 'Usuario válido',
            'user' => [
                'id'     => $user['Id'],
                'nombre' => $user['nombre'],
                'perfil' => $user['perfil'],
                'mail'   => $user['mail']
            ]
        ];
        error_log("verify.php: Verificación exitosa para userId: " . $userId);
        
    } else {
        $response = [
            'success' => false,
            'message' => 'Usuario no encontrado'
        ];
        error_log("verify.php: Usuario no encontrado: " . $userId);
    }
    
    $stmt->close();
    
} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => $e->getMessage()
    ];
    
    error_log("verify.php: Excepción capturada: " . $e->getMessage());
}

echo json_encode($response);
error_log("verify.php: Respuesta enviada.");
?>