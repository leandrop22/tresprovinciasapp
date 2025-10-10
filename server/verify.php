<?php
ini_set("display_errors", 0); // Desactivar la visualización de errores en la salida
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", "/tmp/php-error.log"); // Ruta al archivo de log de errores
error_reporting(E_ALL); // Reportar todos los errores

require_once 'config.php';
require_once 'database.php';

// Configurar respuesta JSON
header('Content-Type: application/json');

try {
    // Log de inicio de la petición
    error_log("verify.php: Petición recibida.");

    // Verificar que sea una petición POST
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        error_log("verify.php: Método no permitido: " . $_SERVER['REQUEST_METHOD']);
        throw new Exception('Método no permitido');
    }
    
    // Obtener datos del cuerpo de la petición
    $raw = file_get_contents('php://input');                         // modo agente
    $input = json_decode($raw, true);

    // Permitir body vacío si la verificación se realiza mediante cookie session_token
    if (!$input) {
        if (!isset($_COOKIE['session_token'])) {
            error_log("verify.php: Datos inválidos o JSON vacío. Contenido recibido: " . $raw);
            throw new Exception('Datos inválidos');
        } else {
            // flujo por cookie: inicializamos input vacío para evitar errores posteriores
            $input = [];
        }
    }
    
    $userId = isset($input['userId']) ? trim($input['userId']) : '';
    $token  = isset($input['token'])  ? trim($input['token'])  : ''; // modo agente

    // Si no viene token en el body, intentar leer cookie session_token (flujo con cookie HttpOnly)
    if (empty($token) && isset($_COOKIE['session_token'])) {
        $token = trim($_COOKIE['session_token']);
        error_log('verify.php: Token obtenido desde cookie session_token');
        $token_from_cookie = true;
    } else {
        $token_from_cookie = false;
    }
    
    // Log de los datos recibidos
    error_log("verify.php: Datos recibidos - userId: " . $userId . " | token: " . ($token ? 'sí' : 'no')); // modo agente
    
    // Conectar a la base de datos
    $db = new Database();
    $connection = $db->getConnection();
    error_log("verify.php: Conexión a la base de datos establecida.");

    /**
     * CAMINO 1: Verificar por token (Google / recuperación)
     * -------------------------------------------
     * Si viene 'token', lo validamos contra Vendedores.reset_token
     * y token_expires > NOW(), y devolvemos el usuario.
     * Opcionalmente invalidamos el token para que sea de un solo uso.
     */
    if (!empty($token)) { // modo agente
        // El token enviado por el cliente es el valor en texto; en DB guardamos su hash (sha256)
        $tokenHash = hash('sha256', $token);

        $sqlTok = "SELECT Id, nombre, estado, perfil, mail 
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
        $stmtTok->bind_result($id, $nombre, $estado, $perfil, $mail);
        $stmtTok->store_result();

        if ($stmtTok->num_rows === 1) {
            $stmtTok->fetch();

            if ((int)$estado === 0) {
                error_log("verify.php: Usuario inactivo (por token): " . $id);
                throw new Exception('Usuario inactivo');
            }

            // Si el token vino por body (legacy) lo invalidamos para que sea single-use.
            // Si vino desde cookie (session), lo mantenemos y extendemos su expiración.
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
            } else {
                // Extender expiración 1 hora más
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
                // También refrescar cookie de sesión (Max-Age 3600)
                if (isset($_COOKIE['session_token'])) {
                    $appScheme = parse_url(APP_URL, PHP_URL_SCHEME) ?: '';
                    $isSecure = ($appScheme === 'https') || (isset($_SERVER['HTTP_HOST']) && !in_array($_SERVER['HTTP_HOST'], ['localhost', '127.0.0.1']));
                    @setcookie('session_token', $_COOKIE['session_token'], time() + 3600, '/', '', $isSecure, true);
                    $cookieHeader = 'session_token=' . rawurlencode($_COOKIE['session_token']) . '; Path=/; Max-Age=3600; HttpOnly; SameSite=Lax';
                    if ($isSecure) { $cookieHeader .= '; Secure'; }
                    header('Set-Cookie: ' . $cookieHeader);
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
     * CAMINO 2: Verificar por userId (flujo clásico)
    
     */
    // Validar que se proporcione el ID de usuario
    if (empty($userId)) {
        error_log("verify.php: ID de usuario requerido.");
        throw new Exception('ID de usuario requerido');
    }

    // Preparar consulta SQL
    $sql = "SELECT Id, nombre, estado, perfil, mail FROM Vendedores WHERE Id = ?";
    $stmt = $connection->prepare($sql);
    
    if (!$stmt) {
        error_log("verify.php: Error en la preparación de la consulta: " . $connection->error);
        throw new Exception('Error en la preparación de la consulta');
    }
    
    $stmt->bind_param("s", $userId);
    $stmt->execute();
    
    // Usar bind_result y fetch en lugar de get_result()
    $stmt->bind_result($id, $nombre, $estado, $perfil, $mail);
    $stmt->store_result(); // Almacenar el resultado para poder usar num_rows

    if ($stmt->num_rows === 1) {
        $stmt->fetch();
        $user = [
            'Id'     => $id,
            'nombre' => $nombre,
            'estado' => $estado,
            'perfil' => $perfil,
            'mail'   => $mail
        ];
        
        // Verificar que el usuario esté activo
        if ($user['estado'] == 0) {
            error_log("verify.php: Usuario inactivo: " . $userId);
            throw new Exception('Usuario inactivo');
        }
        
        // Usuario válido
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
        // Usuario no encontrado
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
    
    // Log del error para debugging
    error_log("verify.php: Excepción capturada: " . $e->getMessage());
}

// Enviar respuesta
echo json_encode($response);
error_log("verify.php: Respuesta enviada.");
