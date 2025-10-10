<?php
require_once 'server/config.php';
require_once 'server/database.php';

// Configurar respuesta JSON
header('Content-Type: application/json');

try {
    // Probar conexión a la base de datos
    $db = new Database();
    $connection = $db->getConnection();
    
    // Verificar que la tabla existe
    $sql = "SHOW TABLES LIKE 'Vendedores'";
    $result = $connection->query($sql);
    
    if ($result->num_rows > 0) {
        // Contar registros en la tabla
        $sql = "SELECT COUNT(*) as total FROM Vendedores";
        $result = $connection->query($sql);
        $row = $result->fetch_assoc();
        
        $response = [
            'success' => true,
            'message' => 'Conexión exitosa',
            'database' => DB_DATABASE,
            'host' => DB_HOST,
            'table_exists' => true,
            'total_vendedores' => $row['total'],
            'timestamp' => date('Y-m-d H:i:s')
        ];
    } else {
        $response = [
            'success' => false,
            'message' => 'La tabla Vendedores no existe',
            'database' => DB_DATABASE,
            'host' => DB_HOST,
            'table_exists' => false,
            'timestamp' => date('Y-m-d H:i:s')
        ];
    }
    
} catch (Exception $e) {
    $response = [
        'success' => false,
        'message' => 'Error de conexión: ' . $e->getMessage(),
        'database' => DB_DATABASE,
        'host' => DB_HOST,
        'timestamp' => date('Y-m-d H:i:s')
    ];
}

// Enviar respuesta
echo json_encode($response, JSON_PRETTY_PRINT);
?>

