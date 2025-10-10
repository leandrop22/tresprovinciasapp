// Configuración de la aplicación
const CONFIG = {
    API_BASE_URL:`${window.location.origin}/tresprovinciasapp/server`,
    STORAGE_KEY: 'tpapp_user'
};

// Estado de la aplicación
let appState = {
    isLoading: true,
    isLoggedIn: false,
    user: null,
    currentScreen: 'loading'
};

// Elementos del DOM
const elements = {
    loadingScreen: document.getElementById('loading-screen'),
    loginScreen: document.getElementById('login-screen'),
    forgotPasswordScreen: document.getElementById('forgot-password-screen'), // NUEVO
    mainAppScreen: document.getElementById('main-app-screen'),
    loginForm: document.getElementById('login-form'),
    userIdInput: document.getElementById('userId'),
    passwordInput: document.getElementById('password'),
    loginBtn: document.getElementById('login-btn'),
    loginText: document.getElementById('login-text'),
    loginSpinner: document.getElementById('login-spinner'),
    
    // NUEVOS elementos
    googleLoginBtn: document.getElementById('google-login-btn'),
    forgotPasswordBtn: document.getElementById('forgot-password-btn'),
    forgotPasswordForm: document.getElementById('forgot-password-form'),
    recoveryInput: document.getElementById('recovery-input'),
    recoveryBtn: document.getElementById('recovery-btn'),
    recoveryText: document.getElementById('recovery-text'),
    recoverySpinner: document.getElementById('recovery-spinner'),
    backToLoginBtn: document.getElementById('back-to-login-btn'),
    
    // Alertas originales
    errorAlert: document.getElementById('error-alert'),
    successAlert: document.getElementById('success-alert'),
    welcomeAlert: document.getElementById('welcome-alert'),
    errorMessage: document.getElementById('error-message'),
    successMessage: document.getElementById('success-message'),
    welcomeMessage: document.getElementById('welcome-message'),
    
    // NUEVAS alertas para recuperación
    forgotErrorAlert: document.getElementById('forgot-error-alert'),
    forgotSuccessAlert: document.getElementById('forgot-success-alert'),
    forgotErrorMessage: document.getElementById('forgot-error-message'),
    forgotSuccessMessage: document.getElementById('forgot-success-message'),

    // Elementos de la pantalla principal (originales)
    menuToggle: document.getElementById('menu-toggle'),
    mainNav: document.getElementById('main-nav'),
    logoutBtnMain: document.getElementById('logout-btn-main'),
    welcomeUserName: document.getElementById('welcome-user-name'),
    userIdMain: document.getElementById('user-id-main'),
    userNameFull: document.getElementById('user-name-full'),
    userProfileMain: document.getElementById('user-profile-main'),
    userEmailMain: document.getElementById('user-email-main'),
    userEmailRowMain: document.getElementById('user-email-row-main'),
    cotizarVida: document.getElementById('cotizar-vida'),
    cotizarSepelio: document.getElementById('cotizar-sepelio')
};

// Utilidades
const utils = {
    // Mostrar/ocultar pantallas
    showScreen(screenName) {
        // Ocultar todas las pantallas
        elements.loadingScreen.classList.add('hidden');
        elements.loginScreen.classList.add('hidden');
        if (elements.forgotPasswordScreen) elements.forgotPasswordScreen.classList.add('hidden'); // NUEVO
        elements.mainAppScreen.classList.add('hidden');

        // Mostrar la pantalla deseada
        if (screenName === 'loading') {
            elements.loadingScreen.classList.remove('hidden');
        } else if (screenName === 'login') {
            elements.loginScreen.classList.remove('hidden');
        } else if (screenName === 'forgotPassword' && elements.forgotPasswordScreen) { // NUEVO
            elements.forgotPasswordScreen.classList.remove('hidden');
        } else if (screenName === 'mainApp') {
            elements.mainAppScreen.classList.remove('hidden');
        }
        
        appState.currentScreen = screenName;
    },

    // Mostrar alertas (mejorado para manejar ambas pantallas)
    showAlert(type, message, screen = 'login') {
        let errorAlert, successAlert, welcomeAlert, errorMessage, successMessage, welcomeMessage;
        
        if (screen === 'forgot') {
            errorAlert = elements.forgotErrorAlert;
            successAlert = elements.forgotSuccessAlert;
            errorMessage = elements.forgotErrorMessage;
            successMessage = elements.forgotSuccessMessage;
        } else {
            errorAlert = elements.errorAlert;
            successAlert = elements.successAlert;
            welcomeAlert = elements.welcomeAlert;
            errorMessage = elements.errorMessage;
            successMessage = elements.successMessage;
            welcomeMessage = elements.welcomeMessage;
        }

        // Ocultar todas las alertas primero
        errorAlert.classList.add('hidden');
        successAlert.classList.add('hidden');
        if (welcomeAlert) welcomeAlert.classList.add('hidden');

        if (type === 'error') {
            errorMessage.textContent = message;
            errorAlert.classList.remove('hidden');
        } else if (type === 'success') {
            successMessage.textContent = message;
            successAlert.classList.remove('hidden');
        } else if (type === 'welcome' && welcomeAlert) {
            welcomeMessage.textContent = message;
            welcomeAlert.classList.remove('hidden');
        }

        // Auto-ocultar después de 5 segundos
        setTimeout(() => {
            errorAlert.classList.add('hidden');
            successAlert.classList.add('hidden');
            if (welcomeAlert) welcomeAlert.classList.add('hidden');
        }, 5000);
    },

    // Habilitar/deshabilitar formulario (mejorado para ambos formularios)
    toggleForm(disabled, formType = 'login') {
        if (formType === 'login') {
            elements.userIdInput.disabled = disabled;
            elements.passwordInput.disabled = disabled;
            elements.loginBtn.disabled = disabled;

            if (disabled) {
                elements.loginText.classList.add('hidden');
                elements.loginSpinner.classList.remove('hidden');
            } else {
                elements.loginText.classList.remove('hidden');
                elements.loginSpinner.classList.add('hidden');
            }
        } else if (formType === 'recovery') {
            elements.recoveryInput.disabled = disabled;
            elements.recoveryBtn.disabled = disabled;

            if (disabled) {
                elements.recoveryText.classList.add('hidden');
                elements.recoverySpinner.classList.remove('hidden');
            } else {
                elements.recoveryText.classList.remove('hidden');
                elements.recoverySpinner.classList.add('hidden');
            }
        }
    },

    clearForm() {
        elements.userIdInput.value = '';
        elements.passwordInput.value = '';
        elements.errorAlert.classList.add('hidden');
        elements.successAlert.classList.add('hidden');
        if (elements.welcomeAlert) elements.welcomeAlert.classList.add('hidden');
    },

    // NUEVA función para limpiar formulario de recuperación
    clearRecoveryForm() {
        if (elements.recoveryInput) elements.recoveryInput.value = '';
        if (elements.forgotErrorAlert) elements.forgotErrorAlert.classList.add('hidden');
        if (elements.forgotSuccessAlert) elements.forgotSuccessAlert.classList.add('hidden');
    },

    saveUser(user) {
        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(user));
        } catch (error) {
            console.error('Error guardando usuario:', error);
        }
    },

    getUser() {
        try {
            const userData = localStorage.getItem(CONFIG.STORAGE_KEY);
            return userData ? JSON.parse(userData) : null;
        } catch (error) {
            console.error('Error obteniendo usuario:', error);
            return null;
        }
    },

    removeUser() {
        try {
            localStorage.removeItem(CONFIG.STORAGE_KEY);
        } catch (error) {
            console.error('Error eliminando usuario:', error);
        }
    },

    displayUser(user) {
        if (elements.welcomeUserName) elements.welcomeUserName.textContent = user.nombre;
        if (elements.userIdMain) elements.userIdMain.textContent = user.id;
        if (elements.userNameFull) elements.userNameFull.textContent = user.nombre;
        if (elements.userProfileMain) elements.userProfileMain.textContent = user.perfil;
        
        if (user.mail && elements.userEmailMain) {
            elements.userEmailMain.textContent = user.mail;
            if (elements.userEmailRowMain) elements.userEmailRowMain.classList.remove('hidden');
        } else {
            if (elements.userEmailRowMain) elements.userEmailRowMain.classList.add('hidden');
        }
    }
};

// API calls
const api = {
    async request(endpoint, options = {}) {
        try {
            const url = `${CONFIG.API_BASE_URL}/${endpoint}`;
            const defaultOptions = {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
            };

            const response = await fetch(url, { ...defaultOptions, ...options });
            
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            const data = await response.json();
            return data;
        } catch (error) {
            console.error('Error en petición API:', error);
            throw error;
        }
    },

    async login(userId, password) {
        return await this.request('login.php', {
            body: JSON.stringify({
                userId: userId.trim(),
                password: password.trim()
            })
        });
    },

    async verify(userId) {
        return await this.request('verify.php', {
            body: JSON.stringify({
                userId: userId
            })
        });
    },

    // NUEVA: verificar por token (Google o recovery)
    async verifyByToken(token) {  
        return await this.request('verify.php', {  
            body: JSON.stringify({ token })        
        });                                        
    },                                            

    // NUEVA función para API de recuperación de contraseña
    async forgotPassword(userInput) {
        return await this.request('forgot-password.php', {
            body: JSON.stringify({
                userInput: userInput.trim()
            })
        });
    }
};

// Manejadores de eventos
const handlers = {
    async handleLogin(event) {
        event.preventDefault();
        
        const userId = elements.userIdInput.value.trim();
        const password = elements.passwordInput.value.trim();

        if (!userId || !password) {
            utils.showAlert('error', 'Por favor ingrese usuario y contraseña');
            return;
        }

        utils.toggleForm(true, 'login');
        utils.showAlert('', '');

        try {
            const result = await api.login(userId, password);

            if (result.success) {
                appState.user = result.user;
                appState.isLoggedIn = true;
                
                utils.saveUser(result.user);
                utils.displayUser(result.user);
                utils.clearForm();
                utils.showScreen('mainApp');
                utils.showAlert('welcome', 'Login exitoso');
            } else {
                utils.showAlert('error', result.message || 'Error en el login');
            }
        } catch (error) {
            console.error('Error en login:', error);
            utils.showAlert('error', 'Error de conexión. Verifique su internet.');
        } finally {
            utils.toggleForm(false, 'login');
        }
    },

    // Manejar Google login
    handleGoogleLogin() {
        window.location.href = '/login.php';  
    },

    // Manejar "Olvidé mi contraseña"
    handleForgotPassword() {
        utils.clearRecoveryForm();
        utils.showScreen('forgotPassword');
    },

    // Manejar formulario de recuperación
    async handleRecovery(event) {
        event.preventDefault();
        
        const userInput = elements.recoveryInput.value.trim();

        if (!userInput) {
            utils.showAlert('error', 'Por favor ingrese su ID de usuario o email', 'forgot');
            return;
        }

        utils.toggleForm(true, 'recovery');
        utils.showAlert('', '', 'forgot');

        try {
            const result = await api.forgotPassword(userInput);

            if (result.success) {
                utils.showAlert('success', result.message, 'forgot');
                // Limpiar formulario después de éxito
                setTimeout(() => {
                    utils.clearRecoveryForm();
                }, 3000);
            } else {
                utils.showAlert('error', result.message || 'Error al procesar solicitud', 'forgot');
            }
        } catch (error) {
            console.error('Error en recuperación:', error);
            utils.showAlert('error', 'Error de conexión. Verifique su internet.', 'forgot');
        } finally {
            utils.toggleForm(false, 'recovery');
        }
    },

    // Volver al login desde recuperación
    handleBackToLogin() {
        utils.clearRecoveryForm();
        utils.showScreen('login');
    },

    async handleLogout() {
        try {
            utils.removeUser();
            appState.user = null;
            appState.isLoggedIn = false;
            
            utils.clearForm();
            utils.showScreen('login');
            utils.showAlert('success', 'Sesión cerrada correctamente');
        } catch (error) {
            console.error('Error en logout:', error);
        }
    },

    async checkAuth() {
        try {
            // ===== Paso 1: si volvemos con token (fragment #t= o ?t=), validarlo primero =====
            const url = new URL(window.location.href);
            let token = null;

            // Intentar leer token desde fragment (index.html#t=TOKEN) - preferible por privacidad
            if (window.location.hash) {
                const m = window.location.hash.match(/#t=([^&]+)/);
                if (m && m[1]) {
                    try { token = decodeURIComponent(m[1]); } catch (e) { token = m[1]; }
                }
            }

            // Si no está en fragment, soportar el método legacy ?t=TOKEN
            if (!token) {
                token = url.searchParams.get('t');
            }

            if (token) {
                const tRes = await api.verifyByToken(token);
                if (tRes.success && tRes.user) {
                    appState.user = tRes.user;
                    appState.isLoggedIn = true;
                    utils.saveUser(tRes.user);
                    utils.displayUser(tRes.user);

                    // Limpiar token de la URL para no dejarlo en el historial
                    if (window.location.hash && window.location.hash.includes('t=')) {
                        window.history.replaceState({}, '', url.pathname + url.search);
                    } else {
                        url.searchParams.delete('t');
                        window.history.replaceState({}, '', url.pathname + (url.search ? '?' + url.searchParams.toString() : ''));
                    }

                    utils.showScreen('mainApp');
                    return;
                }
            }

            // ===== Paso 2: flujo clásico con usuario guardado =====
            const savedUser = utils.getUser();
            if (savedUser) {
                const result = await api.verify(savedUser.id);
                if (result.success) {
                    appState.user = result.user;
                    appState.isLoggedIn = true;
                    utils.displayUser(result.user);
                    utils.showScreen('mainApp');
                } else {
                    utils.removeUser();
                    utils.showScreen('login');
                }
            } else {
                utils.showScreen('login');
            }
        } catch (error) {
            console.error('Error verificando autenticación:', error);
            utils.showScreen('login');
        } finally {
            appState.isLoading = false;
        }
    },

    toggleMenu() {
        if (elements.mainNav) {
            elements.mainNav.classList.toggle('active');
        }
    },

    handleCotizarVida() {
        alert('Navegando a Cotizar Vida');
    },

    handleCotizarSepelio() {
        alert('Navegando a Cotizar Sepelio');
    }
};

// Inicialización de la aplicación
function initApp() {
    // Agregar event listeners (verificando que existan)
    if (elements.loginForm) {
        elements.loginForm.addEventListener('submit', handlers.handleLogin);
    }
    if (elements.googleLoginBtn) {
        elements.googleLoginBtn.addEventListener('click', handlers.handleGoogleLogin);
    }
    if (elements.forgotPasswordBtn) {
        elements.forgotPasswordBtn.addEventListener('click', handlers.handleForgotPassword);
    }
    if (elements.forgotPasswordForm) {
        elements.forgotPasswordForm.addEventListener('submit', handlers.handleRecovery);
    }
    if (elements.backToLoginBtn) {
        elements.backToLoginBtn.addEventListener('click', handlers.handleBackToLogin);
    }
    if (elements.logoutBtnMain) {
        elements.logoutBtnMain.addEventListener('click', handlers.handleLogout);
    }
    if (elements.menuToggle) {
        elements.menuToggle.addEventListener('click', handlers.toggleMenu);
    }
    if (elements.cotizarVida) {
        elements.cotizarVida.addEventListener('click', handlers.handleCotizarVida);
    }
    if (elements.cotizarSepelio) {
        elements.cotizarSepelio.addEventListener('click', handlers.handleCotizarSepelio);
    }

    // Manejar tecla Enter en campos de input
    if (elements.userIdInput) {
        elements.userIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                elements.passwordInput.focus();
            }
        });
    }
    if (elements.passwordInput) {
        elements.passwordInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                handlers.handleLogin(e);
            }
        });
    }

    // Verificar autenticación inicial
    setTimeout(() => {
        handlers.checkAuth();
    }, 1000); // Simular tiempo de carga

    console.log('TPApp inicializada correctamente');
}

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

// Manejar errores globales
window.addEventListener('error', (event) => {
    console.error('Error global:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada no manejada:', event.reason);
    event.preventDefault();
});

// Exportar para debugging (solo en desarrollo)
if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.TPApp = {
        state: appState,
        utils: utils,
        api: api,
        handlers: handlers
    };
}
