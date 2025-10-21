<?php
ini_set("display_errors", 0);
ini_set("log_errors", 1);
ini_set("error_log", __DIR__ . "/php-error.log");
error_reporting(E_ALL);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';

header('Content-Type: application/json');

try {
    error_log("logout.php: Petición recibida.");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        error_log("logout.php: Método no permitido: " . $_SERVER['REQUEST_METHOD']);
        throw new Exception('Método no permitido');
    }

    // Obtener el token de la cookie si existe
    $token = isset($_COOKIE['session_token']) ? trim($_COOKIE['session_token']) : '';
    
    if (!empty($token)) {
        $tokenHash = hash('sha256', $token);
        
        // Invalidar el token en la base de datos
        $db = new Database();
        $connection = $db->getConnection();
        
        $sql = "UPDATE Vendedores SET reset_token = NULL, token_expires = NULL WHERE reset_token = ?";
        $stmt = $connection->prepare($sql);
        
        if ($stmt) {
            $stmt->bind_param("s", $tokenHash);
            $stmt->execute();
            
            if ($stmt->affected_rows > 0) {
                error_log("logout.php: Token invalidado en BD");
            }
            
            $stmt->close();
        }
    }

    // Eliminar la cookie del navegador
    $appScheme = parse_url(APP_URL, PHP_URL_SCHEME) ?: '';
    $isSecure = ($appScheme === 'https') || (isset($_SERVER['HTTP_HOST']) && !in_array($_SERVER['HTTP_HOST'], ['localhost', '127.0.0.1']));
    $cookieDomain = (strpos(APP_URL, 'localhost') !== false || strpos(APP_URL, '127.0.0.1') !== false) ? '' : '.tresprovinciassa.com.ar';

    // Setear cookie con tiempo pasado para eliminarla
    @setcookie('session_token', '', time() - 3600, '/', $cookieDomain, $isSecure, true);
    
    // Header manual para asegurar eliminación
    $cookieHeader = 'session_token=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax';
    if ($cookieDomain) {
        $cookieHeader .= '; Domain=' . $cookieDomain;
    }
    if ($isSecure) {
        $cookieHeader .= '; Secure';
    }
    header('Set-Cookie: ' . $cookieHeader);

    error_log("logout.php: Cookie eliminada");

    $response = [
        'success' => true,
        'message' => 'Sesión cerrada correctamente'
    ];

} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => $e->getMessage()
    ];
    
    error_log("logout.php: Excepción capturada: " . $e->getMessage());
}

echo json_encode($response);
error_log("logout.php: Respuesta enviada.");
?>
