<?php
require_once __DIR__ . '/config.php';

echo "=== TEST DE CONEXIÓN A BASE DE DATOS ===\n\n";

echo "Configuración:\n";
echo "Host: " . DB_HOST . "\n";
echo "Usuario: " . DB_USER . "\n";
echo "Base de datos: " . DB_DATABASE . "\n";
echo "---\n\n";

try {
    $conn = new mysqli(DB_HOST, DB_USER, DB_PASSWORD, DB_DATABASE);

    if ($conn->connect_error) {
        die("❌ Error de conexión: " . $conn->connect_error);
    }

    echo "✅ Conexión exitosa\n\n";

    // Test: contar usuarios
    $result = $conn->query("SELECT COUNT(*) as total FROM Vendedores");
    $row = $result->fetch_assoc();
    echo "Total de vendedores: " . $row['total'] . "\n";

    // Test: estructura de tabla
    echo "\nEstructura de tabla Vendedores:\n";
    $columns = $conn->query("DESCRIBE Vendedores");
    while ($col = $columns->fetch_assoc()) {
        echo "  - " . $col['Field'] . " (" . $col['Type'] . ")\n";
    }

    $conn->close();

} catch (Exception $e) {
    echo "❌ Excepción: " . $e->getMessage();
}
?>
