# TPApp - Aplicación Web de Login (Frontend y Backend Integrados)

Esta es la aplicación web de login para vendedores, con el frontend (HTML/CSS/JS) y el backend (PHP) integrados para un despliegue sencillo en el mismo dominio.

## 🚀 Despliegue

El objetivo es desplegar esta aplicación en `tpapp.tresprovinciassa.com.ar`.

### Contenido del Paquete `tpapp-completo-hosting.zip`

Este paquete contiene todos los archivos necesarios para el frontend y el backend:

- **Frontend (HTML/CSS/JavaScript):**
  - `index.html`: La página principal de la aplicación.
  - `styles.css`: Los estilos CSS para un diseño moderno y responsive.
  - `app.js`: La lógica JavaScript que maneja el login, la sesión y la comunicación con el backend.

- **Backend (PHP):**
  - `config.php`: Configuración de la base de datos y cabeceras CORS.
  - `database.php`: Clase para la conexión a la base de datos MySQL.
  - `login.php`: Endpoint para la autenticación de usuarios.
  - `verify.php`: Endpoint para verificar la sesión de un usuario.
  - `test.php`: Un script para probar la conexión a la base de datos.
  - `.htaccess`: Archivo de configuración del servidor Apache para CORS y seguridad.

### Instrucciones de Despliegue en Hosting Towebs

1.  **Descomprime** el archivo `tpapp-completo-hosting.zip`.
2.  **Conéctate** a tu panel de control de towebs (cPanel o similar).
3.  Navega al **Administrador de Archivos**.
4.  Dirígete a la carpeta raíz de tu dominio `tpapp.tresprovinciassa.com.ar` (usualmente `public_html`).
5.  **Sube TODOS los archivos** descomprimidos (`index.html`, `styles.css`, `app.js`, `config.php`, `database.php`, `login.php`, `verify.php`, `test.php`, `.htaccess`) directamente a esta carpeta raíz.
6.  **Verifica los permisos** de los archivos PHP y `.htaccess` (deben ser 644) y las carpetas (755).

### Verificación Post-Despliegue

1.  **Verifica el Backend:** Abre `https://tpapp.tresprovinciassa.com.ar/test.php` en tu navegador. Deberías ver una respuesta JSON indicando `"success": true` y los detalles de la base de datos.
2.  **Verifica el Frontend:** Abre `https://tpapp.tresprovinciassa.com.ar` en tu navegador. Deberías ver la pantalla de login.

## 💡 Solución de Problemas - "Error de conexión. Verifique su internet."

Si `test.php` funciona pero el login da este error, las causas más comunes son:

1.  **Problemas de CORS:** Aunque `.htaccess` y `config.php` tienen configuraciones CORS, algunos servidores pueden requerir ajustes adicionales o la configuración puede no estar activa. Asegúrate de que el módulo `mod_headers` esté habilitado en tu servidor Apache.
2.  **URL del Backend:** La aplicación JavaScript (`app.js`) usa `window.location.origin` para construir la URL del backend. Esto significa que si tu frontend está en `https://tpapp.tresprovinciassa.com.ar`, intentará llamar a `https://tpapp.tresprovinciassa.com.ar/login.php`. Si el backend está en un subdirectorio o un dominio diferente, esto causará un error.
    - **Verifica:** Que `login.php` y `verify.php` sean accesibles directamente desde tu navegador (ej. `https://tpapp.tresprovinciassa.com.ar/login.php`). Si ves un error PHP, el problema es del backend. Si ves un 404, los archivos no están en la ubicación correcta.
3.  **Errores Silenciosos de PHP:** A veces, los errores PHP no se muestran en el navegador. Revisa los logs de errores de tu hosting para ver si hay mensajes relacionados con `login.php` o `verify.php`.
4.  **Bloqueo por Firewall/Seguridad:** Es menos común, pero el hosting podría tener reglas de seguridad que bloqueen las peticiones POST desde JavaScript. Contacta al soporte técnico de towebs si sospechas esto.

### Ajuste Potencial en `app.js` (Si el backend no está en la raíz)

Si por alguna razón los archivos PHP no pueden estar en la misma raíz que `index.html` (por ejemplo, si están en una subcarpeta como `api/`), necesitarías ajustar la `API_BASE_URL` en `app.js`:

```javascript
const CONFIG = {
    API_BASE_URL: 'https://tpapp.tresprovinciassa.com.ar/api', // Ejemplo si el backend está en /api
    STORAGE_KEY: 'tpapp_user'
};
```

**Importante:** Si realizas este cambio, deberás volver a subir el `app.js` modificado.

## 📞 Soporte

Si después de revisar estos puntos el problema persiste, por favor, proporciona los siguientes detalles:

-   Capturas de pantalla de la consola del navegador (F12 -> Console) al intentar hacer login.
-   Capturas de pantalla de la pestaña "Network" (F12 -> Network) al intentar hacer login, mostrando el estado de la petición a `login.php`.
-   Cualquier mensaje de error de los logs de tu hosting.

Esto nos ayudará a diagnosticar el problema con mayor precisión.

