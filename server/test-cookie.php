<?php
// Test simple de cookies
header('Content-Type: text/html; charset=utf-8');

// Establecer una cookie de prueba
setcookie('test_cookie', 'test_value_' . time(), time() + 3600, '/', '', false, true);

echo '<h1>Test de Cookies</h1>';
echo '<p>Cookie establecida: test_cookie</p>';
echo '<h2>Cookies recibidas:</h2>';
echo '<pre>';
print_r($_COOKIE);
echo '</pre>';
echo '<h2>Headers enviados:</h2>';
echo '<pre>';
print_r(headers_list());
echo '</pre>';
echo '<br><a href="test-cookie.php">Recargar para ver la cookie</a>';
?>
