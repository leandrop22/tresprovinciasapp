<?php
ini_set("display_errors", 0); // Desactivar visualización de errores
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", __DIR__ . "/php-error.log"); // Ruta al archivo de log de errores en Windows
error_reporting(E_ALL); // Reportar todos los errores

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';


// Configurar respuesta JSON
header('Content-Type: application/json');

try {
    error_log("forgot-password.php: Petición recibida.");

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        error_log("forgot-password.php: Método no permitido: " . $_SERVER['REQUEST_METHOD']);
        throw new Exception('Método no permitido');
    }
    
    $input = json_decode(file_get_contents('php://input'), true);
    
    if (!$input) {
        error_log("forgot-password.php: Datos inválidos o JSON vacío.");
        throw new Exception('Datos inválidos');
    }
    
    $userInput = isset($input['userInput']) ? trim($input['userInput']) : '';
    
    error_log("forgot-password.php: Datos recibidos - userInput: " . $userInput);

    if (empty($userInput)) {
        error_log("forgot-password.php: ID de usuario o email requerido.");
        throw new Exception('ID de usuario o email requerido');
    }
    
    $db = new Database();
    $connection = $db->getConnection();
    error_log("forgot-password.php: Conexión a la base de datos establecida.");

    $sql = "SELECT Id, nombre, mail FROM Vendedores WHERE (Id = ? OR mail = ?) AND estado = 1";
    $stmt = $connection->prepare($sql);
    
    if (!$stmt) {
        error_log("forgot-password.php: Error en la preparación de la consulta: " . $connection->error);
        throw new Exception('Error en la preparación de la consulta');
    }
    
    $stmt->bind_param("ss", $userInput, $userInput);
    $stmt->execute();
    
    $stmt->bind_result($id, $nombre, $mail);
    $stmt->store_result();

    if ($stmt->num_rows === 1) {
        $stmt->fetch();
        
        // Verificar que el usuario tenga email registrado
        if (!$mail) {
            error_log("forgot-password.php: Usuario sin email: " . $userInput);
            // Mensaje genérico para no revelar datos
            $response = [
                'success' => true,
                'message' => 'Si el usuario existe, se enviarán las instrucciones a su email'
            ];
            echo json_encode($response);
            exit;
        }
        
        // Generar token y hashearlo antes de guardar
        $token = bin2hex(random_bytes(32));
        $tokenHash = hash('sha256', $token); // CORRECCIÓN: Hashear antes de guardar
        $expiry = date('Y-m-d H:i:s', time() + 3600); // 1 hora de expiración
        
        $updateSql = "UPDATE Vendedores SET reset_token = ?, token_expires = ? WHERE Id = ?";
        $updateStmt = $connection->prepare($updateSql);
        
        if (!$updateStmt) {
            error_log("forgot-password.php: Error en la preparación de la consulta de actualización: " . $connection->error);
            throw new Exception('Error en la preparación de la consulta de actualización');
        }
        
        $updateStmt->bind_param("sss", $tokenHash, $expiry, $id); // Usar $tokenHash
        $updateStmt->execute();
        
        if ($updateStmt->affected_rows > 0) {
            // El enlace usa el token en texto plano (sin hashear)
            $resetLink = APP_URL_BASE . "/reset-password.php?token=" . $token; 
            
            // MODO DESARROLLO: Comentar sendPasswordResetEmail y mostrar el link directamente
            // $emailSent = sendPasswordResetEmail($mail, $nombre, $resetLink);
            $emailSent = true; // Simular envío exitoso
            
            if ($emailSent) {
                $response = [
                    'success' => true,
                    'message' => 'Token generado correctamente. (En producción se enviaría por email)',
                    'dev_reset_link' => $resetLink // Solo para desarrollo
                ];
                error_log("forgot-password.php: Token generado para: " . $mail . " - Link: " . $resetLink);
            } else {
                throw new Exception('Error al enviar el email. Intente nuevamente.');
            }
        } else {
            error_log("forgot-password.php: Error al actualizar token para usuario: " . $id);
            throw new Exception('Error al generar token de recuperación');
        }
        
        $updateStmt->close();
        
    } else {
        // Mensaje genérico para usuarios no encontrados
        $response = [
            'success' => true,
            'message' => 'Si el usuario existe, se enviarán las instrucciones a su email'
        ];
        error_log("forgot-password.php: Usuario no encontrado o inactivo, enviando mensaje genérico.");
    }
    
    $stmt->close();
    
} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => $e->getMessage()
    ];
    
    error_log("forgot-password.php: Excepción capturada: " . $e->getMessage());
}

echo json_encode($response);
error_log("forgot-password.php: Respuesta enviada.");

// Función para enviar email de recuperación COMPLETA
function sendPasswordResetEmail($email, $nombre, $resetLink) {
    try {
        $subject = "Recuperación de contraseña - TPApp";
        
        $message = "
        <html>
        <head>
            <title>Recuperación de contraseña</title>
            <style>
                body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
                .container { max-width: 600px; margin: 0 auto; padding: 20px; }
                .header { background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
                .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
                .button { background: #3b82f6; color: white; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block; margin: 20px 0; }
                .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 12px; }
            </style>
        </head>
        <body>
            <div class='container'>
                <div class='header'>
                    <h1>TPApp - Tres Provincias</h1>
                    <p>Recuperación de contraseña</p>
                </div>
                <div class='content'>
                    <h2>Hola " . htmlspecialchars($nombre) . ",</h2>
                    <p>Recibimos una solicitud para restablecer la contraseña de tu cuenta en TPApp.</p>
                    <p>Haz clic en el siguiente botón para crear una nueva contraseña:</p>
                    <p style='text-align: center;'>
                        <a href='" . $resetLink . "' class='button'>Restablecer Contraseña</a>
                    </p>
                    <p><strong>Este enlace expirará en 1 hora.</strong></p>
                    <p>Si no solicitaste este cambio, puedes ignorar este email de forma segura.</p>
                    <p>Si tienes problemas con el botón, copia y pega este enlace en tu navegador:</p>
                    <p style='background: #e5e7eb; padding: 10px; border-radius: 4px; word-break: break-all; font-size: 12px;'>" . $resetLink . "</p>
                </div>
                <div class='footer'>
                    <p>Este email fue enviado automáticamente desde TPApp - Tres Provincias<br>
                    Por favor no respondas a este email.</p>
                </div>
            </div>
        </body>
        </html>
        ";
        
        $headers = "MIME-Version: 1.0" . "\r\n";
        $headers .= "Content-type:text/html;charset=UTF-8" . "\r\n";
        $headers .= "From: TPApp - Tres Provincias <noreply@tresprovinciassa.com.ar>" . "\r\n";
        $headers .= "Reply-To: noreply@tresprovinciassa.com.ar" . "\r\n";
        
        $result = mail($email, $subject, $message, $headers);
        
        if ($result) {
            error_log("forgot-password.php: Email enviado exitosamente usando mail() de PHP");
        } else {
            error_log("forgot-password.php: Error al enviar email usando mail() de PHP");
        }
        
        return $result;
        
    } catch (Exception $e) {
        error_log("forgot-password.php: Error en función sendPasswordResetEmail: " . $e->getMessage());
        return false;
    }
}
?>