<?php
ini_set("display_errors", 0); // Desactivar la visualización de errores en la salida
ini_set("log_errors", 1); // Habilitar el registro de errores
ini_set("error_log", "/tmp/php-error.log"); // Ruta al archivo de log de errores
error_reporting(E_ALL); // Reportar todos los errores

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';


$token = isset($_GET['token']) ? trim($_GET['token']) : '';
$error = '';
$success = '';

error_log("reset-password.php: Petición recibida. Token: " . ($token ? 'Sí' : 'No'));

// Procesar formulario de reset
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['token'] ?? '';
    $newPassword = $_POST['new_password'] ?? '';
    $confirmPassword = $_POST['confirm_password'] ?? '';
    
    error_log("reset-password.php: Procesando formulario POST. Token: " . ($token ? 'Sí' : 'No'));
    
    try {
        if (empty($newPassword) || empty($confirmPassword)) {
            throw new Exception('Todos los campos son requeridos');
        }
        
        if ($newPassword !== $confirmPassword) {
            throw new Exception('Las contraseñas no coinciden');
        }
        
        if (strlen($newPassword) < 6) {
            throw new Exception('La contraseña debe tener al menos 6 caracteres');
        }
        
        // CORRECCIÓN: Hashear el token antes de la consulta
        $tokenHash = hash('sha256', $token); 
        
        $db = new Database();
        $connection = $db->getConnection();
        error_log("reset-password.php: Conexión a la base de datos establecida.");
        
        // Verificar token y que no haya expirado
        $sql = "SELECT Id FROM Vendedores WHERE reset_token = ? AND token_expires > NOW() AND estado = 1";
        $stmt = $connection->prepare($sql);
        
        if (!$stmt) {
            error_log("reset-password.php: Error en la preparación de la consulta de verificación: " . $connection->error);
            throw new Exception('Error en la preparación de la consulta');
        }
        
        $stmt->bind_param("s", $tokenHash); // Usar $tokenHash
        $stmt->execute();
        
        $stmt->bind_result($userId);
        $stmt->store_result();
        
        if ($stmt->num_rows === 1) {
            $stmt->fetch();
            error_log("reset-password.php: Token válido para usuario: " . $userId);
            
            // Actualizar contraseña y limpiar token
            $updateSql = "UPDATE Vendedores SET clave = ?, reset_token = NULL, token_expires = NULL WHERE Id = ?";
            $updateStmt = $connection->prepare($updateSql);
            
            if (!$updateStmt) {
                error_log("reset-password.php: Error en la preparación de la consulta de actualización: " . $connection->error);
                throw new Exception('Error en la preparación de la consulta de actualización');
            }
            
            $updateStmt->bind_param("ss", $newPassword, $userId);
            $updateStmt->execute();
            
            if ($updateStmt->affected_rows > 0) {
                $success = 'Contraseña actualizada exitosamente. Ya puedes iniciar sesión.';
                error_log("reset-password.php: Contraseña actualizada exitosamente para usuario: " . $userId);
            } else {
                error_log("reset-password.php: No se pudo actualizar la contraseña para usuario: " . $userId);
                throw new Exception('Error al actualizar la contraseña. Intente nuevamente.');
            }
            
            $updateStmt->close();
            
        } else {
            error_log("reset-password.php: Token inválido o expirado: " . ($token ? 'Sí' : 'No'));
            throw new Exception('Token inválido o expirado. Vuelva a solicitar la recuperación.');
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        $error = $e->getMessage();
        error_log("reset-password.php: Error en POST: " . $e->getMessage());
    }
}

// Verificar que el token sea válido al cargar la página
if (!empty($token) && empty($error) && empty($success)) {
    try {
        // CORRECCIÓN: Hashear el token antes de la consulta
        $tokenHash = hash('sha256', $token); 
        
        $db = new Database();
        $connection = $db->getConnection();
        
        $sql = "SELECT Id FROM Vendedores WHERE reset_token = ? AND token_expires > NOW() AND estado = 1";
        $stmt = $connection->prepare($sql);
        
        if (!$stmt) {
            error_log("reset-password.php: Error en la preparación de la consulta de verificación inicial: " . $connection->error);
            throw new Exception('Error al verificar token');
        }
        
        $stmt->bind_param("s", $tokenHash); // Usar $tokenHash
        $stmt->execute();
        $stmt->store_result();
        
        if ($stmt->num_rows === 0) {
            $error = 'Token inválido o expirado';
            error_log("reset-password.php: Token inválido en verificación inicial: " . ($token ? 'Sí' : 'No'));
        } else {
            error_log("reset-password.php: Token válido en verificación inicial.");
        }
        
        $stmt->close();
        
    } catch (Exception $e) {
        $error = 'Error al verificar token';
        error_log("reset-password.php: Error en verificación inicial: " . $e->getMessage());
    }
}

if (empty($token)) {
    $error = 'Token de recuperación requerido';
    error_log("reset-password.php: Token no proporcionado");
}
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Restablecer Contraseña - TPApp</title>
    <link rel="stylesheet" href="styles.css">
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
    <style>
        /* Estilos específicos para esta página */
        .reset-container {
            width: 100%;
            max-width: 400px;
            margin: 0 auto;
        }
        
        .password-requirements {
            font-size: 0.75rem;
            color: #6b7280;
            margin-top: 0.25rem;
        }
        
        .success-content {
            text-align: center;
            padding: 2rem 1.5rem;
        }
        
        .success-content .icon-circle {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            box-shadow: 0 8px 16px rgba(16, 185, 129, 0.3);
        }
        /* Botón de volver al login con estilo link */
        .btn-link {
            background: none;
            color: #3b82f6;
            text-decoration: none;
            padding: 0.75rem 1rem;
            margin-top: 0.5rem;
            display: block;
            text-align: center;
            font-weight: 500;
        }
        .btn-link:hover {
            text-decoration: underline;
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="reset-container">
            <div class="card">
                <div class="card-header">
                    <div class="icon-circle <?= $success ? 'success' : '' ?>">
                        <i class="fas fa-<?= $success ? 'check' : 'key' ?>"></i>
                    </div>
                    <h1><?= $success ? '¡Contraseña Actualizada!' : 'Restablecer Contraseña' ?></h1>
                    <p class="subtitle"><?= $success ? 'Tu contraseña ha sido cambiada exitosamente' : 'Ingresa tu nueva contraseña' ?></p>
                </div>
                
                <div class="card-content <?= $success ? 'success-content' : '' ?>">
                    <?php if ($error): ?>
                        <div class="alert alert-error">
                            <i class="fas fa-exclamation-circle"></i>
                            <?= htmlspecialchars($error) ?>
                        </div>
                    <?php endif; ?>

                    <?php if ($success): ?>
                        <div class="alert alert-success">
                            <i class="fas fa-check-circle"></i>
                            <?= htmlspecialchars($success) ?>
                        </div>
                        <a href="/" class="btn btn-primary">Ir al Login</a>
                    <?php elseif (!$error): ?>
                        <form method="POST">
                            <input type="hidden" name="token" value="<?= htmlspecialchars($token) ?>">
                            
                            <div class="form-group">
                                <label for="new_password">Nueva Contraseña</label>
                                <div class="input-wrapper">
                                    <i class="fas fa-lock input-icon"></i>
                                    <input type="password" id="new_password" name="new_password" placeholder="Ingrese nueva contraseña" required>
                                </div>
                                <div class="password-requirements">
                                    Mínimo 6 caracteres
                                </div>
                            </div>

                            <div class="form-group">
                                <label for="confirm_password">Confirmar Contraseña</label>
                                <div class="input-wrapper">
                                    <i class="fas fa-lock input-icon"></i>
                                    <input type="password" id="confirm_password" name="confirm_password" placeholder="Confirme nueva contraseña" required>
                                </div>
                            </div>

                            <button type="submit" class="btn btn-primary">
                                Actualizar Contraseña
                            </button>
                        </form>
                        
                        <a href="/" class="btn-link">Volver al Login</a>
                    <?php else: ?>
                        <a href="/" class="btn btn-primary">Volver al Login</a>
                    <?php endif; ?>
                </div>
            </div>
        </div>
    </div>
</body>
</html>