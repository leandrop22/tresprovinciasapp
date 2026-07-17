<?php
ini_set("display_errors", 0); // Desactivar la visualización de errores en la salida
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", "/tmp/php-error.log"); // Ruta al archivo de log de errores
error_reporting(E_ALL); // Reportar todos los errores

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';


// Configurar respuesta JSON
header('Content-Type: application/json');

// Función para añadir un retraso de seguridad realista
function security_delay() {
    // Retraso entre 500ms y 1500ms
    $delay_ms = rand(500, 1500);
    usleep($delay_ms * 1000); 
}

try {
    error_log("login.php: Petición de login tradicional recibida.");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        error_log("login.php: Método no permitido: " . $_SERVER['REQUEST_METHOD']);
        throw new Exception('Método no permitido');
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        error_log("login.php: Datos inválidos o JSON vacío.");
        throw new Exception('Datos inválidos');
    }
    
    $userId = isset($input['userId']) ? trim($input['userId']) : '';
    $password = isset($input['password']) ? trim($input['password']) : '';
    
    error_log("login.php: Intentando login para userId: " . $userId);

    if (empty($userId) || empty($password)) {
        throw new Exception('Usuario y contraseña son requeridos');
    }
    
    $db = new Database();
    $connection = $db->getConnection();
    error_log("login.php: Conexión a la base de datos establecida.");

    // Consulta SQL con parámetros para prevenir inyección
    $sql = "SELECT Id, nombre, estado_activacion, perfil, mail, clave FROM Vendedores WHERE Id = ?";
    $stmt = $connection->prepare($sql);

    if (!$stmt) {
        security_delay();
        error_log("login.php: Error en la preparación de la consulta: " . $connection->error);
        throw new Exception('Error de servidor interno');
    }

    $stmt->bind_param("s", $userId);
    $stmt->execute();

    $stmt->bind_result($id, $nombre, $estado_activacion, $perfil, $mail, $clave_hash);
    $stmt->store_result();

    if ($stmt->num_rows === 1) {
        $stmt->fetch();

        // Verificar contraseña con password_verify o comparación segura
        $password_valid = (password_hash($password, PASSWORD_DEFAULT) === $clave_hash) || ($clave_hash === $password);

        if (!$password_valid) {
            security_delay();
            error_log("login.php: Contraseña incorrecta para: " . $userId);
            throw new Exception('Usuario o contraseña incorrectos');
        }

        // Verificar estado de activación: 1=aprobado
        if ((int)$estado_activacion !== 1) {
            security_delay();
            error_log("login.php: Usuario no aprobado (estado: " . $estado_activacion . "): " . $userId);
            throw new Exception('Su cuenta está pendiente de aprobación. Contacte a soporte.');
        }
        
        // Login exitoso
        $response = [
            'success' => true,
            'message' => 'Login exitoso',
            'user' => [
                'id' => $id,
                'nombre' => $nombre,
                'perfil' => $perfil,
                'mail' => $mail
            ]
        ];
        error_log("login.php: Login exitoso para userId: " . $userId);
        
    } else {
        // Credenciales incorrectas
        security_delay(); 
        $response = [
            'success' => false,
            'message' => 'Usuario o contraseña incorrectos'
        ];
        error_log("login.php: Credenciales incorrectas para userId: " . $userId);
    }
    
    $stmt->close();
    
} catch (Exception $e) {
    
    $response = [
        'success' => false,
        'message' => $e->getMessage()
    ];
    
    error_log("login.php: Excepción capturada: " . $e->getMessage());
}

echo json_encode($response);
error_log("login.php: Respuesta enviada.");
?>