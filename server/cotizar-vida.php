<?php
ini_set('display_errors', 0);
ini_set('log_errors', 1);
ini_set('error_log', '/tmp/php-error.log');
error_reporting(E_ALL);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';

header('Content-Type: application/json');

// Pricing tables — kept server-side only
$TARIFA = [
    'M' => [30=>2100, 35=>2400, 40=>2900, 45=>3600, 50=>4800, 55=>6200, 60=>8500],
    'F' => [30=>1800, 35=>2100, 40=>2500, 45=>3100, 50=>4100, 55=>5400, 60=>7200],
];
$FACTOR = [500000=>1, 1000000=>2, 2000000=>4, 3000000=>6, 5000000=>10];
$ADIC_DEF = [
    'acc' => ['nombre'=>'Cobertura por accidente', 'desc'=>'Doble indemnización en caso de accidente', 'valor'=>350],
    'inv' => ['nombre'=>'Invalidez total',          'desc'=>'Cobertura ante invalidez permanente total', 'valor'=>280],
    'enf' => ['nombre'=>'Enfermedad grave',          'desc'=>'Diagnóstico de enfermedades críticas',      'valor'=>420],
];

/**
 * If a session cookie is present, validate it.
 * Traditional (userId/password) logins do not set a cookie, so we only
 * reject the request when a cookie IS provided but IS invalid/expired.
 */
function check_session_cookie($connection) {
    $token = isset($_COOKIE['session_token']) ? trim($_COOKIE['session_token']) : '';
    if (empty($token)) return; // no cookie → allow (traditional login path)

    $hash = hash('sha256', $token);
    $stmt = $connection->prepare(
        "SELECT Id FROM Vendedores WHERE reset_token = ? AND token_expires > NOW() AND estado_activacion = 1 LIMIT 1"
    );
    if (!$stmt) throw new Exception('Error de servidor');
    $stmt->bind_param('s', $hash);
    $stmt->execute();
    $stmt->store_result();
    $valid = $stmt->num_rows === 1;
    $stmt->close();
    if (!$valid) throw new Exception('Sesión expirada. Vuelva a iniciar sesión.');
}

try {
    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        throw new Exception('Método no permitido');
    }

    $input = json_decode(file_get_contents('php://input'), true);
    if (!is_array($input)) throw new Exception('Datos inválidos');

    $db = new Database();
    $connection = $db->getConnection();

    check_session_cookie($connection);

    // Read and sanitize inputs
    $suma      = isset($input['suma'])      ? (int)$input['suma']              : 0;
    $edad      = isset($input['edad'])      ? (int)$input['edad']              : 0;
    $sexo      = isset($input['sexo'])      ? strtoupper(trim($input['sexo'])) : '';
    $adicIds   = isset($input['adicionales']) && is_array($input['adicionales'])
                    ? $input['adicionales'] : [];

    // Validate
    if (!array_key_exists($suma, $FACTOR)) {
        throw new Exception('Suma asegurada no válida');
    }
    if (!in_array($sexo, ['M', 'F'], true)) {
        throw new Exception('Sexo no válido');
    }
    if (!isset($TARIFA[$sexo][$edad])) {
        throw new Exception('Edad no válida');
    }
    foreach ($adicIds as $id) {
        if (!array_key_exists((string)$id, $ADIC_DEF)) {
            throw new Exception('Adicional no válido');
        }
    }

    // Calculate
    $premioBase = $TARIFA[$sexo][$edad] * $FACTOR[$suma];

    // Build available additionals list (always return all; client toggles)
    $adics = [];
    foreach ($ADIC_DEF as $id => $def) {
        $adics[] = [
            'id'     => $id,
            'nombre' => $def['nombre'],
            'desc'   => $def['desc'],
            'valor'  => $def['valor'],
        ];
    }

    echo json_encode([
        'success'    => true,
        'premioBase' => $premioBase,
        'adicionales'=> $adics,
    ]);

} catch (Exception $e) {
    error_log('cotizar-vida.php: ' . $e->getMessage());
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}
?>
