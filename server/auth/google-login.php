<?php
require_once __DIR__ . '/../config.php';

// Construir URL de autorización de Google OAuth 2.0
$params = [
    'client_id'     => GOOGLE_CLIENT_ID,
    'redirect_uri'  => GOOGLE_REDIRECT_URI,
    'response_type' => 'code',
    'scope'         => 'openid email profile',
    'access_type'   => 'online',
    'prompt'        => 'select_account'
];

$authUrl = 'https://accounts.google.com/o/oauth2/v2/auth?' . http_build_query($params);

// Redirigir al usuario a Google para autenticación
header('Location: ' . $authUrl);
exit;
