# TPApp - Portal de Vendedores Tres Provincias

Aplicación web completa para vendedores de **Tres Provincias Seguros de Personas S.A.**, con autenticación segura, dashboard interactivo y módulos de cotización.

---

## 🚀 Características Principales

### 🔐 Autenticación Segura y Múltiple

* Login tradicional con **usuario y contraseña**
* **Login con Google OAuth 2.0**
* Recuperación de contraseña por email
* **Sesiones seguras** con cookies HttpOnly
* Tokens hasheados (SHA-256) en base de datos

### 📊 Dashboard Interactivo

* Bienvenida personalizada con datos del usuario
* Sidebar con navegación moderna
* Diseño responsive adaptable a móviles y tablets
* Footer corporativo siempre visible

### 🧱 Seguridad Implementada

* Contraseñas hasheadas con bcrypt
* Tokens de sesión en SHA-256
* Cookies HttpOnly + SameSite=Lax
* Expiración automática de sesión (1 hora)
* Logout con invalidación de token en BD

### 🎨 Interfaz de Usuario

* Diseño moderno con gradientes y animaciones suaves
* Modo responsive completo
* Textos truncados con ellipsis (...)
* Alertas visuales y accesibilidad mejorada

---

## 📁 Estructura del Proyecto

```
tresprovinciasapp/
├── client/                      # Frontend
│   ├── index.html              # Página principal
│   ├── styles.css              # Estilos CSS
│   ├── app.js                  # Lógica principal JS
│   └── moduls/                 # Módulos de cotización
│       ├── vida.html
│       ├── vida.js
│       ├── sepelio.html
│       └── sepelio.js
├── server/                      # Backend PHP
│   ├── config.php              # Configuración general
│   ├── database.php            # Conexión a BD
│   ├── login.php               # Login tradicional
│   ├── verify.php              # Verificación de sesión
│   ├── forgot-password.php     # Recuperación de contraseña
│   ├── reset-password.php      # Restablecer contraseña
│   ├── logout.php              # Cierre de sesión
│   └── auth/                   # Autenticación Google
│       ├── google-login.php
│       └── callback.php
└── README.md
```

---

## ⚙️ Configuración Rápida

### 🗄️ Base de Datos MySQL

```sql
CREATE TABLE Vendedores (
  Id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  Clave VARCHAR(255) NOT NULL,
  estado TINYINT DEFAULT 1,
  perfil INT DEFAULT 1,
  fecha DATETIME DEFAULT CURRENT_TIMESTAMP,
  mail VARCHAR(100),
  google_sub VARCHAR(255),
  reset_token VARCHAR(255),
  token_expires DATETIME
);
```

### 🔧 Archivo `config.php`

```php
// PRODUCCIÓN
define('APP_URL', 'https://tpapp.tresprovinciassa.com.ar');
define('DB_HOST', 'mail.tresprovinciassa.com.ar');
define('DB_USER', 'usuario');
define('DB_PASSWORD', 'password');
define('DB_DATABASE', 'tresprovincias_bd');

// Google OAuth 2.0
define('GOOGLE_CLIENT_ID', 'tu-client-id.apps.googleusercontent.com');
define('GOOGLE_CLIENT_SECRET', 'tu-client-secret');
define('GOOGLE_REDIRECT_URI', APP_URL . '/server/auth/callback.php');
```

---

## 🧭 Flujo de Autenticación

```
Usuario → index.html → login.php → verify.php → dashboard
```

1. El usuario inicia sesión (ID + contraseña o Google)
2. El backend genera token y cookie segura
3. La cookie expira a la hora o al cerrar sesión

---

## 📋 Funcionalidades Clave

| Funcionalidad        | Descripción               | Estado |
| -------------------- | ------------------------- | ------ |
| Login tradicional    | Usuario y contraseña      | ✅      |
| Login Google OAuth   | Inicio rápido y seguro    | ✅      |
| Recuperar contraseña | Vía email con token       | ✅      |
| Logout seguro        | Invalida token en BD      | ✅      |
| Dashboard            | Bienvenida + cotizaciones | ✅      |
| Responsive completo  | Móvil y desktop           | ✅      |

---

## 🧱 Despliegue en Hosting Towebs

1. Subir carpetas `client/` y `server/` al hosting
2. Configurar `config.php` con datos reales
3. Importar la base de datos MySQL
4. Acceder a:

   * Frontend: `https://tpapp.tresprovinciassa.com.ar/client/`
   * Backend test: `https://tpapp.tresprovinciassa.com.ar/server/test.php`

---

## 🛠️ Logs y Depuración

**PHP:** `server/php-error.log`
**JS (navegador):** F12 → Console

---

## 🆕 Cambios v2.0 (Octubre 2025)

* ➕ Login con Google OAuth 2.0
* ➕ Recuperación de contraseña por email
* 🔐 Tokens hasheados con SHA-256
* 🔐 Cookies HttpOnly + SameSite
* 🎨 Interfaz renovada responsive
* ⚙️ Logout y expiración automática

---

## 📞 Soporte y Contacto
Comunicarse con Claudio o Leandro
---

**© 2025 Tres Provincias Seguros de Personas S.A.**
Portal de Vendedores - Versión 2.0
