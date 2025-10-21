# TPApp - Portal de Vendedores Tres Provincias

Aplicación web completa para vendedores de Tres Provincias Seguros de Personas S.A., con sistema de autenticación, dashboard y gestión de cotizaciones.

## 🚀 Características Principales

### ✅ **Sistema de Autenticación Múltiple**
- **Login tradicional** con usuario y contraseña
- **Login con Google OAuth 2.0** para acceso rápido y seguro
- **Recuperación de contraseña** por email
- **Sesiones seguras** con cookies HttpOnly
- **Tokens hasheados** en base de datos (SHA-256)

### 📊 **Dashboard Interactivo**
- Bienvenida personalizada con datos del usuario
- Navegación lateral (sidebar) con menú de opciones
- Diseño responsive adaptable a móviles y tablets
- Footer corporativo con información de la empresa

### � **Mejoras de Seguridad**
- **Autenticación con cookies HttpOnly** (no accesibles desde JavaScript)
- **Tokens hasheados en BD** (SHA-256) - nunca se almacenan en texto plano
- **Verificación de email** en login con Google
- **Expiración automática de sesiones** (1 hora)
- **Logout completo** con invalidación de tokens en BD y eliminación de cookies
- **Headers de seguridad** configurados en `.htaccess`

### 🎨 **Interfaz de Usuario**
- Diseño moderno con gradientes y animaciones
- Modo responsive para todos los dispositivos
- Truncamiento de texto largo con ellipsis (...)
- Footer siempre visible
- Menú móvil hamburguesa
- Alertas visuales para feedback de acciones

## 📁 Estructura del Proyecto

```
tresprovinciasapp/
├── client/                      # Frontend
│   ├── index.html              # Página principal
│   ├── styles.css              # Estilos CSS
│   ├── app.js                  # Lógica principal JavaScript
│   ├── mobile-nav.js           # Navegación móvil
│   ├── assets/                 # Imágenes y recursos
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
│   ├── logout.php              # Cierre de sesión
│   ├── forgot-password.php     # Recuperación de contraseña
│   ├── reset-password.php      # Restablecer contraseña
│   ├── .htaccess               # Configuración Apache
│   └── auth/                   # Autenticación OAuth
│       ├── google-login.php    # Inicio OAuth Google
│       └── callback.php        # Callback OAuth Google
└── README.md
```

## 🔧 Configuración

## 🔧 Configuración

### Base de Datos MySQL

La aplicación requiere una tabla `Vendedores` con la siguiente estructura:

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

**Campos importantes:**
- `Clave`: Contraseña hasheada con `password_hash()` (PHP)
- `google_sub`: ID único de Google para vincular cuentas
- `reset_token`: Token hasheado (SHA-256) para sesiones y recuperación
- `token_expires`: Fecha de expiración del token
- `mail`: Email del usuario (requerido para login con Google y recuperación)

### Archivo `config.php`

Configurar las credenciales según el entorno:

```php
// PRODUCCIÓN
define('APP_URL', 'https://tpapp.tresprovinciassa.com.ar');
define('APP_URL_BASE', 'https://tpapp.tresprovinciassa.com.ar/server');
define('DB_HOST', 'mail.tresprovinciassa.com.ar');
define('DB_USER', 'tu_usuario');
define('DB_PASSWORD', 'tu_password');
define('DB_DATABASE', 'tu_base_de_datos');

// Google OAuth 2.0
define('GOOGLE_CLIENT_ID', 'tu-client-id.apps.googleusercontent.com');
define('GOOGLE_CLIENT_SECRET', 'tu-client-secret');
define('GOOGLE_REDIRECT_URI', APP_URL . '/server/auth/callback.php');
```

### Configuración de Google OAuth

1. Ir a [Google Cloud Console](https://console.cloud.google.com)
2. Crear un proyecto o seleccionar uno existente
3. Habilitar "Google+ API"
4. Crear credenciales OAuth 2.0:
   - Tipo: Aplicación web
   - URIs de redireccionamiento autorizados: `https://tpapp.tresprovinciassa.com.ar/server/auth/callback.php`
5. Copiar Client ID y Client Secret a `config.php`

## 🚀 Instalación y Despliegue

### Desarrollo Local (XAMPP)

1. Clonar el repositorio en `C:\xampp\htdocs\`
2. Configurar `config.php` con datos de desarrollo
3. Importar la estructura de BD en MySQL
4. Acceder a `http://localhost/tresprovinciasapp/client/index.html`

### Producción (Hosting)

1. **Subir archivos** al servidor:
   - Carpeta `client/` completa
   - Carpeta `server/` completa
   
2. **Configurar `config.php`**:
   - Cambiar URLs a producción
   - Configurar credenciales de BD de producción
   
3. **Verificar permisos**:
   - Archivos PHP: `644`
   - Directorios: `755`
   - `.htaccess`: `644`

4. **Probar**:
   - Backend: `https://tpapp.tresprovinciassa.com.ar/server/test.php`
   - Frontend: `https://tpapp.tresprovinciassa.com.ar/client/index.html`

## 📖 Funcionalidades Detalladas

### Login Tradicional
1. Usuario ingresa ID y contraseña
2. Backend verifica en BD con `password_verify()`
3. Se genera token único y se hashea (SHA-256)
4. Token se almacena en BD y se envía como cookie HttpOnly
5. Frontend guarda datos de usuario en `localStorage`
6. Redirección al dashboard

### Login con Google
1. Usuario hace clic en "Continuar con Google"
2. Redirección a Google para autenticación
3. Google devuelve código de autorización
4. Backend intercambia código por tokens de acceso
5. Backend obtiene información del perfil (email verificado)
6. Si el email existe en BD, se vincula con `google_sub`
7. Si no existe, se crea nuevo usuario automáticamente
8. Se genera sesión y redirección al dashboard

### Recuperación de Contraseña
1. Usuario ingresa email o ID
2. Backend verifica que el usuario existe
3. Se genera token de recuperación único
4. Token se hashea (SHA-256) y se guarda en BD
5. Email con enlace de recuperación (1 hora de validez)
6. Usuario hace clic en enlace y define nueva contraseña
7. Contraseña se hashea con `password_hash()`
8. Token se invalida después de usarlo

### Cierre de Sesión
1. Usuario hace clic en "Cerrar sesión"
2. Backend invalida token en BD (pone NULL)
3. Cookie de sesión se elimina del navegador
4. `localStorage` se limpia
5. Redirección al login

## 🔒 Seguridad Implementada

### Protección de Datos
- ✅ Contraseñas hasheadas con `password_hash()` (bcrypt)
- ✅ Tokens de sesión hasheados con SHA-256
- ✅ Cookies HttpOnly (no accesibles desde JavaScript)
- ✅ SameSite=Lax para prevenir CSRF
- ✅ Secure flag en producción (HTTPS)

### Validaciones
- ✅ Verificación de email en login con Google
- ✅ Comprobación de estado activo de usuarios
- ✅ Expiración automática de tokens (1 hora)
- ✅ Sanitización de inputs en backend
- ✅ Prepared statements para prevenir SQL injection

### Headers de Seguridad
```apache
# .htaccess
Header always set Access-Control-Allow-Origin "*"
Header always set Access-Control-Allow-Methods "POST, GET, OPTIONS"
Header always set Access-Control-Allow-Headers "Content-Type, Authorization"
```

## 🐛 Solución de Problemas

### Error: "Usuario o contraseña incorrectos"
- Verificar que el usuario existe en BD y `estado = 1`
- Verificar que la contraseña esté hasheada con `password_hash()`
- Revisar logs en `server/php-error.log`

### Error: "Token inválido o vencido"
- El token expira después de 1 hora
- Cerrar sesión y volver a iniciar
- Verificar que `token_expires > NOW()` en BD

### Login con Google no funciona
- Verificar que Google Cloud Console tenga la URI correcta
- Verificar que `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` sean correctos
- Verificar que el email del usuario esté verificado en Google
- Revisar logs en consola del navegador (F12)

### Footer cortado
- Ya corregido con `padding-bottom` en `.main-content`
- Verificar que `--footer-height` esté definida (64px)

### Texto largo se desborda
- Ya corregido con `text-overflow: ellipsis`
- Hover sobre el texto muestra el contenido completo

## 📊 Logs y Debugging

### Logs PHP
Ubicación: `server/php-error.log`

```bash
# Ver últimas líneas
tail -f server/php-error.log
```

### Logs JavaScript
Desactivados en producción, activar descomentando:
```javascript
// En app.js, mobile-nav.js, callback.php
// console.log(...) → Descomentar para ver logs
```

## 🔄 Flujo de Autenticación

```
┌─────────────────────────────────────────────────────────────┐
│                    USUARIO ACCEDE                           │
└──────────────────────┬──────────────────────────────────────┘
                       │
                       ▼
              ┌────────────────┐
              │  index.html    │
              │  (checkAuth)   │
              └────────┬───────┘
                       │
         ┌─────────────┴─────────────┐
         │                           │
         ▼                           ▼
┌────────────────┐          ┌────────────────┐
│ localStorage   │          │   Cookie       │
│ tiene usuario? │          │ session_token? │
└────────┬───────┘          └────────┬───────┘
         │                           │
         │ SÍ                        │ SÍ
         ▼                           ▼
┌────────────────┐          ┌────────────────┐
│ verify.php     │          │ verify.php     │
│ (por userId)   │          │ (por token)    │
└────────┬───────┘          └────────┬───────┘
         │                           │
         └───────────┬───────────────┘
                     │
                     ▼ Válido
            ┌────────────────┐
            │   DASHBOARD    │
            └────────────────┘
```

## 🎯 Mejoras Recientes (v2.0)

### ✨ Nuevas Funcionalidades
- ✅ **Login con Google OAuth 2.0** - Autenticación rápida y segura
- ✅ **Recuperación de contraseña** - Vía email con token temporal
- ✅ **Dashboard completo** - Pantalla principal con navegación
- ✅ **Módulos de cotización** - Vida y Sepelio
- ✅ **Menú responsive** - Hamburguesa para móviles
- ✅ **Footer corporativo** - Siempre visible con logo

### 🔐 Mejoras de Seguridad
- ✅ **Cookies HttpOnly** - Token no accesible desde JavaScript
- ✅ **Tokens hasheados** - SHA-256 en base de datos
- ✅ **Logout completo** - Invalidación de tokens en BD
- ✅ **Expiración automática** - Sesiones válidas por 1 hora
- ✅ **Verificación de email** - Requerido para Google OAuth

### 🎨 Mejoras de UI/UX
- ✅ **Truncamiento de texto** - Ellipsis (...) para emails largos
- ✅ **Footer fijo** - Siempre visible, no se corta
- ✅ **Responsive mejorado** - Adaptable a todos los tamaños
- ✅ **Animaciones suaves** - Transiciones en menús y botones
- ✅ **Alertas visuales** - Feedback claro de acciones

## 📝 Changelog

### v2.0.0 (Octubre 2025)
- ➕ Implementado login con Google OAuth 2.0
- ➕ Agregado sistema de recuperación de contraseña
- ➕ Creado dashboard con módulos de cotización
- ➕ Implementado logout seguro con invalidación de tokens
- ➕ Mejorado sistema de sesiones con cookies HttpOnly
- ➕ Agregado truncamiento de texto largo con ellipsis
- 🔧 Corregido problema de footer cortado
- 🔧 Mejorado responsive para tablets y móviles
- 🔐 Tokens ahora se hashean con SHA-256 antes de guardar
- 🔐 Cookies configuradas como HttpOnly y SameSite=Lax

### v1.0.0 (Inicial)
- ✅ Login básico con usuario y contraseña
- ✅ Verificación de sesión
- ✅ Conexión a base de datos MySQL
- ✅ Frontend responsive básico

## 🚀 Roadmap Futuro

### Próximas Funcionalidades
- [ ] Recuperación de contraseña por SMS
- [ ] Autenticación de dos factores (2FA)
- [ ] Historial de cotizaciones
- [ ] Exportación de cotizaciones a PDF
- [ ] Panel de administración para gestión de usuarios
- [ ] Notificaciones push
- [ ] Modo oscuro completo
- [ ] Integración con API de cotizaciones en tiempo real

## 👥 Equipo de Desarrollo

**Desarrollado para Tres Provincias Seguros de Personas S.A.**

- Backend: PHP 7.4+
- Frontend: HTML5, CSS3, JavaScript ES6+
- Base de datos: MySQL 5.7+
- Autenticación: Google OAuth 2.0
- Hosting: Compatible con Apache + PHP

## 📞 Contacto y Soporte

Para reportar problemas o solicitar nuevas funcionalidades:

1. Revisar la sección de **Solución de Problemas**
2. Verificar logs en `server/php-error.log`
3. Revisar consola del navegador (F12)
4. Contactar al equipo de desarrollo con:
   - Descripción del problema
   - Capturas de pantalla
   - Logs relevantes
   - Pasos para reproducir

---

**© 2025 Tres Provincias Seguros de Personas S.A.**

*Portal de Vendedores - Versión 2.0*

 
 