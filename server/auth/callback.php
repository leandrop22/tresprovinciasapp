<?php
require_once __DIR__ . '/../../config.php';
require_once __DIR__ . '/../../database.php';

if (empty($_GET['code'])) {
    header('Location: /');
    exit;
}

// Intercambiar el code por tokens (usar file_get_contents pero validar respuesta HTTP)
 $post = http_build_query([
    'code'          => $_GET['code'],
    'client_id'     => GOOGLE_CLIENT_ID,
    'client_secret' => GOOGLE_CLIENT_SECRET,
    'redirect_uri'  => GOOGLE_REDIRECT_URI,
    'grant_type'    => 'authorization_code'
]);

 $opts = [
    'http' => [
        'method'  => 'POST',
        'header'  => "Content-Type: application/x-www-form-urlencoded\r\n" .
                     "Content-Length: " . strlen($post) . "\r\n",
        'content' => $post,
        'timeout' => 10
    ]
];

 $tokenRes = @file_get_contents('https://oauth2.googleapis.com/token', false, stream_context_create($opts));
 if ($tokenRes === false) {
    error_log('OAuth token request failed for code: ' . ($_GET['code'] ?? '')); 
    header('Location: /');
    exit;
 }

 $tokens = json_decode($tokenRes, true);
 if (empty($tokens['access_token'])) {
    error_log('OAuth token response invalid: ' . substr($tokenRes, 0, 200));
    header('Location: /');
    exit;
 }

// Obtener perfil y validar
 $ctx = stream_context_create(['http' => ['header' => "Authorization: Bearer " . $tokens['access_token'] . "\r\n", 'timeout' => 10]]);
 $userinfoRes = @file_get_contents('https://openidconnect.googleapis.com/v1/userinfo', false, $ctx);
 if ($userinfoRes === false) {
    error_log('Failed to fetch userinfo for access_token');
    header('Location: /');
    exit;
 }

 $userinfo = json_decode($userinfoRes, true);
 $email = $userinfo['email'] ?? null;
 $sub   = $userinfo['sub'] ?? null;
 $name  = $userinfo['name'] ?? '';
 $email_verified = $userinfo['email_verified'] ?? false;

 if (!$email || !$sub) {
    error_log('Userinfo missing email or sub: ' . substr($userinfoRes, 0, 200));
    header('Location: /');
    exit;
 }

 // Requerir email verificado por seguridad (si su flujo lo permite)
 if ($email_verified !== true) {
    error_log('Login attempt with unverified email: ' . $email);
    header('Location: /');
    exit;
 }

// Conectar a la base y mergear por email
 $db  = new Database();
 $conn = $db->getConnection();
 $stmt = $conn->prepare("SELECT Id, google_sub, estado FROM Vendedores WHERE mail = ? LIMIT 1");
 if (!$stmt) {
    error_log('DB prepare failed: ' . $conn->error);
    header('Location: /');
    exit;
 }
 $stmt->bind_param("s", $email);
 $stmt->execute();
 $res  = $stmt->get_result();

 if ($row = $res->fetch_assoc()) {
    // Vincular sub si está vacío
    if (empty($row['google_sub'])) {
        $stmt2 = $conn->prepare("UPDATE Vendedores SET google_sub = ? WHERE Id = ?");
        if ($stmt2) {
            $stmt2->bind_param("si", $sub, $row['Id']);
            $stmt2->execute();
            $stmt2->close();
        } else {
            error_log('DB prepare failed (update google_sub): ' . $conn->error);
        }
    }
    $userId = (int)$row['Id'];
 } else {
    // Crear usuario nuevo
    $perfilDefault = 1;
    // Generar contraseña aleatoria pero almacenarla *hashada* si se usa
    $randomPass    = bin2hex(random_bytes(12));
    $hashedPass    = password_hash($randomPass, PASSWORD_DEFAULT);
    $stmt3 = $conn->prepare("INSERT INTO Vendedores (nombre, Clave, estado, perfil, fecha, mail, google_sub) VALUES (?,?,1,?,NOW(),?,?)");
    if (!$stmt3) {
        error_log('DB prepare failed (insert): ' . $conn->error);
        header('Location: /');
        exit;
    }
    $stmt3->bind_param("ssiss", $name, $hashedPass, $perfilDefault, $email, $sub);
    if (!$stmt3->execute()) {
        error_log('DB execute failed (insert): ' . $stmt3->error);
        header('Location: /');
        exit;
    }
    $userId = (int)$conn->insert_id;
    $stmt3->close();
 }

// Generar token corto como los de recovery (usado aquí como token de sesión)
 $token   = bin2hex(random_bytes(32));
 $expires = (new DateTime('+1 hour'))->format('Y-m-d H:i:s');

// Guardamos en DB el hash del token para no almacenar tokens en texto plano
 $tokenHash = hash('sha256', $token);

 $stmt4 = $conn->prepare("UPDATE Vendedores SET reset_token = ?, token_expires = ? WHERE Id = ?");
 if ($stmt4) {
    $stmt4->bind_param("ssi", $tokenHash, $expires, $userId);
    if (!$stmt4->execute()) {
        error_log('DB execute failed (update token): ' . $stmt4->error);
    }
    $stmt4->close();
 } else {
    error_log('DB prepare failed (update token): ' . $conn->error);
 }

// Establecer cookie HttpOnly; el flag Secure se aplica solo si APP_URL usa https
 $cookieName = 'session_token';
 $cookieValue = $token;
 $maxAge = 3600; // 1 hora

 $appScheme = parse_url(APP_URL, PHP_URL_SCHEME) ?: '';
 $isSecure = ($appScheme === 'https') || (isset($_SERVER['HTTP_HOST']) && !in_array($_SERVER['HTTP_HOST'], ['localhost', '127.0.0.1']));

 // Intentar setcookie (compatibilidad PHP). El sexto parámetro es secure.
 @setcookie($cookieName, $cookieValue, time() + $maxAge, '/', '', $isSecure, true);

 // Preparar header Set-Cookie manualmente para SameSite (y solo incluir Secure si corresponde)
 $cookieHeader = rawurlencode($cookieName) . '=' . rawurlencode($cookieValue) . '; Path=/; Max-Age=' . $maxAge . '; HttpOnly; SameSite=Lax';
 if ($isSecure) {
    $cookieHeader .= '; Secure';
 }
 header('Set-Cookie: ' . $cookieHeader);

// En lugar de redirigir directamente, devolvemos una página intermedia que
// realizará una llamada a verify.php usando la cookie HttpOnly que acabamos de setear.
// De esta forma el frontend no recibe el token en la URL y la verificación se hace automáticamente.

 $appIndex = APP_URL . '/index.html';
 // Salida HTML mínima
 header('Content-Type: text/html; charset=utf-8');
 echo '<!doctype html><html><head><meta charset="utf-8"><title>Redirigiendo...</title></head><body>'; 
 echo '<p>Redirigiendo, espere...</p>';
 echo '<script>
 (async function(){
    try {
       // Llamar a verify.php sin cuerpo; la cookie session_token será enviada automáticamente (same-origin)
       const res = await fetch("' . (APP_URL . '/verify.php') . '", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({}) });
       const data = await res.json();
       if (data && data.success) {
          // Redirigir a aplicación
          window.location.href = "' . $appIndex . '";
       } else {
          // Si falla, ir al login y mostrar mensaje (fallback simple)
          window.location.href = "' . $appIndex . '";
       }
    } catch (e) {
       console.error(e);
       window.location.href = "' . $appIndex . '";
    }
 })();
 </script>';
 echo '</body></html>';
 exit;