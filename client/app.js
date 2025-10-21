// Configuración de la aplicación
const CONFIG = {
    API_BASE_URL: `${window.location.origin}/tresprovinciasapp/server`,
    STORAGE_KEY: 'tpapp_user'
};

// Estado de la aplicación
let appState = {
    isLoading: true,
    isLoggedIn: false,
    user: null,
    currentScreen: 'loading',
    currentModule: null 
};

// Elementos del DOM
const elements = {
    loadingScreen: document.getElementById('loading-screen'),
    loginScreen: document.getElementById('login-screen'),
    forgotPasswordScreen: document.getElementById('forgot-password-screen'),
    mainAppScreen: document.getElementById('main-app-screen'),
    sidebarLogo: document.getElementById('sidebar-logo'),
    loginForm: document.getElementById('login-form'),
    userIdInput: document.getElementById('userId'),
    passwordInput: document.getElementById('password'),
    loginBtn: document.getElementById('login-btn'),
    loginText: document.getElementById('login-text'),
    loginSpinner: document.getElementById('login-spinner'),
    
    googleLoginBtn: document.getElementById('google-login-btn'),
    forgotPasswordBtn: document.getElementById('forgot-password-btn'),
    forgotPasswordForm: document.getElementById('forgot-password-form'),
    recoveryInput: document.getElementById('recovery-input'),
    recoveryBtn: document.getElementById('recovery-btn'),
    recoveryText: document.getElementById('recovery-text'),
    recoverySpinner: document.getElementById('recovery-spinner'),
    backToLoginBtn: document.getElementById('back-to-login-btn'),
    
    errorAlert: document.getElementById('error-alert'),
    successAlert: document.getElementById('success-alert'),
    welcomeAlert: document.getElementById('welcome-alert'), 
    errorMessage: document.getElementById('error-message'),
    successMessage: document.getElementById('success-message'),
    welcomeMessage: document.getElementById('welcome-message'),
    
    forgotErrorAlert: document.getElementById('forgot-error-alert'),
    forgotSuccessAlert: document.getElementById('forgot-success-alert'),
    forgotErrorMessage: document.getElementById('forgot-error-message'),
    forgotSuccessMessage: document.getElementById('forgot-success-message'),

    menuToggle: document.getElementById('menu-toggle'),
    mainNav: document.getElementById('main-nav'),
    logoutBtnMain: document.getElementById('logout-btn-main'),
    welcomeUserName: document.getElementById('welcome-user-name'),
    userIdMain: document.getElementById('user-id-main'),
    userNameFull: document.getElementById('user-name-full'),
    userProfileMain: document.getElementById('user-profile-main'),
    userEmailMain: document.getElementById('user-email-main'),
    userEmailRowMain: document.getElementById('user-email-row-main'),
    
    contentArea: document.getElementById('content-area'),
    gotoMainBtn: document.getElementById('goto-main-btn'),
    quotationCardsContainer: document.getElementById('quotation-cards'),
    cotizarVida: document.getElementById('cotizar-vida'),
    cotizarSepelio: document.getElementById('cotizar-sepelio')
};

// Utilidades
const utils = {
    
    showScreen(screenName) {
        // Ocultar todas las pantallas
        [elements.loadingScreen, elements.loginScreen, elements.forgotPasswordScreen, elements.mainAppScreen].forEach(screen => {
            if (screen) {
                screen.classList.add('hidden');
                screen.style.display = 'none';
            }
        });
        // Mostrar solo la pantalla deseada
        let target = null;
        if (screenName === 'loading') target = elements.loadingScreen;
        else if (screenName === 'login') target = elements.loginScreen;
        else if (screenName === 'forgotPassword') target = elements.forgotPasswordScreen;
        else if (screenName === 'mainApp') target = elements.mainAppScreen;
        if (target) {
            target.classList.remove('hidden');
            target.style.display = 'block';
        }
        appState.currentScreen = screenName;
        console.log('Pantalla actual:', screenName);
    },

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

        if (errorAlert) errorAlert.classList.add('hidden');
        if (successAlert) successAlert.classList.add('hidden');
        if (welcomeAlert) welcomeAlert.classList.add('hidden');

        if (type === 'error' && message && errorAlert && errorMessage) {
            errorMessage.textContent = message;
            errorAlert.classList.remove('hidden');
        } else if (type === 'success' && message && successAlert && successMessage) {
            successMessage.textContent = message;
            successAlert.classList.remove('hidden');
        } else if (type === 'welcome' && welcomeAlert && welcomeMessage && message) {
            welcomeMessage.textContent = message;
            welcomeAlert.classList.remove('hidden');
        }

        setTimeout(() => {
            if (errorAlert) errorAlert.classList.add('hidden');
            if (successAlert) successAlert.classList.add('hidden');
            if (welcomeAlert) welcomeAlert.classList.add('hidden');
        }, 5000);
    },

    toggleForm(disabled, formType = 'login') {
        if (formType === 'login') {
            if (elements.userIdInput) elements.userIdInput.disabled = disabled;
            if (elements.passwordInput) elements.passwordInput.disabled = disabled;
            if (elements.loginBtn) elements.loginBtn.disabled = disabled;
            if (elements.googleLoginBtn) elements.googleLoginBtn.disabled = disabled;
            if (elements.forgotPasswordBtn) elements.forgotPasswordBtn.disabled = disabled;

            if (disabled) {
                if (elements.loginText) elements.loginText.classList.add('hidden');
                if (elements.loginSpinner) elements.loginSpinner.classList.remove('hidden');
            } else {
                if (elements.loginText) elements.loginText.classList.remove('hidden');
                if (elements.loginSpinner) elements.loginSpinner.classList.add('hidden');
            }
        } else if (formType === 'recovery') {
            if (elements.recoveryInput) elements.recoveryInput.disabled = disabled;
            if (elements.recoveryBtn) elements.recoveryBtn.disabled = disabled;
            if (elements.backToLoginBtn) elements.backToLoginBtn.disabled = disabled;

            if (disabled) {
                if (elements.recoveryText) elements.recoveryText.classList.add('hidden');
                if (elements.recoverySpinner) elements.recoverySpinner.classList.remove('hidden');
            } else {
                if (elements.recoveryText) elements.recoveryText.classList.remove('hidden');
                if (elements.recoverySpinner) elements.recoverySpinner.classList.add('hidden');
            }
        }
    },

    clearForm() {
        if (elements.userIdInput) elements.userIdInput.value = '';
        if (elements.passwordInput) elements.passwordInput.value = '';
        utils.showAlert('', '');
    },

    clearRecoveryForm() {
        if (elements.recoveryInput) elements.recoveryInput.value = '';
        utils.showAlert('', '', 'forgot');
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
        // Also populate secondary welcome (hero)
        const w2 = document.getElementById('welcome-user-name-2');
        if (w2) w2.textContent = user.nombre;
        if (elements.userIdMain) elements.userIdMain.textContent = user.id;
        if (elements.userNameFull) elements.userNameFull.textContent = user.nombre;
        if (elements.userProfileMain) elements.userProfileMain.textContent = user.perfil;
        
        if (user.mail && elements.userEmailMain) {
            elements.userEmailMain.textContent = user.mail;
            if (elements.userEmailRowMain) elements.userEmailRowMain.classList.remove('hidden');
        } else {
            if (elements.userEmailRowMain) elements.userEmailRowMain.classList.add('hidden');
        }
    },
    
    async loadModule(moduleName) {
        const moduleUrl = `./moduls/${moduleName}.js`; 
        
        try {
            if (elements.contentArea) {
                elements.contentArea.innerHTML = `
                    <div class="loading-content">
                        <div class="spinner"></div>
                        <p>Cargando módulo de ${moduleName}...</p>
                    </div>
                `;
            }
            if (elements.quotationCardsContainer) {
                elements.quotationCardsContainer.classList.add('hidden');
            }

            const module = await import(moduleUrl);
            
            if (module.render) {
                module.render(elements.contentArea); 
                appState.currentModule = moduleName;
            } else {
                throw new Error(`Módulo ${moduleName} no tiene la función 'render'.`);
            }
            
        } catch (error) {
            console.error(`Error cargando el módulo ${moduleName}:`, error);
            const userBoxHtml = document.querySelector('.user-info-main')?.outerHTML || '';
            
            if (elements.contentArea) {
                elements.contentArea.innerHTML = `
                    <div class="welcome-section" style="background-color: #fef2f2; border-color: #fecaca; color: #dc2626;">
                        <h1>Error de Carga</h1>
                        <p>No se pudo cargar el módulo de ${moduleName}.</p>
                        <p>Asegúrate de que /client/moduls/${moduleName}.js exista.</p>
                    </div>
                    ${userBoxHtml}
                `;
            }
            if (elements.quotationCardsContainer) {
                elements.quotationCardsContainer.classList.remove('hidden');
            }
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
                credentials: 'include' 
            };

            // timeout support
            const controller = new AbortController();
            const timeout = options.timeout || 8000; // 8s default
            const id = setTimeout(() => controller.abort(), timeout);

            const response = await fetch(url, { ...defaultOptions, ...options, signal: controller.signal });
            clearTimeout(id);
            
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

    async verifyByToken(token) {  
        return await this.request('verify.php', {  
            body: JSON.stringify({ token })        
        });                                        
    },                                            

    async forgotPassword(userInput) {
        return await this.request('forgot-password.php', {
            body: JSON.stringify({
                userInput: userInput.trim()
            })
        , timeout: 10000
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

    handleGoogleLogin() {
        window.location.href = `${CONFIG.API_BASE_URL}/auth/google-login.php`;  
    },

    handleForgotPassword() {
        utils.clearRecoveryForm();
        utils.showScreen('forgotPassword');
        setTimeout(() => {
            if (elements.recoveryInput) elements.recoveryInput.focus();
        }, 300);
    },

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
                // If server returns a reset_link (local dev), show it to the user
                if (result.reset_link) {
                    const msg = result.message + '\n\nEnlace de recuperación (entorno local): ' + result.reset_link;
                    utils.showAlert('success', msg, 'forgot');
                } else {
                    utils.showAlert('success', result.message, 'forgot');
                }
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

    handleBackToLogin() {
        utils.clearRecoveryForm();
        utils.showScreen('login');
        setTimeout(() => {
            if (elements.userIdInput) elements.userIdInput.focus();
        }, 300);
    },

    async handleLogout() {
        try {
            utils.removeUser();
            appState.user = null;
            appState.isLoggedIn = false;
            // Limpiar caches y storage para asegurar logout completo
            try { caches.keys().then(keys => keys.forEach(k => caches.delete(k))); } catch(e) {}
            try { sessionStorage.clear(); } catch(e) {}

            if (elements.quotationCardsContainer) {
                elements.quotationCardsContainer.classList.remove('hidden');
            }

            utils.clearForm();
            utils.showScreen('login');
            utils.showAlert('success', 'Sesión cerrada correctamente');

            setTimeout(() => {
                if (elements.userIdInput) elements.userIdInput.focus();
            }, 300);

            // Forzar recarga para limpiar cualquier estado en memoria
            setTimeout(() => { window.location.reload(); }, 600);

        } catch (error) {
            console.error('Error en logout:', error);
        }
    },

    async checkAuth() {
        try {
            const url = new URL(window.location.href);
            let token = null;

            if (window.location.hash) {
                const m = window.location.hash.match(/#t=([^&]+)/);
                if (m && m[1]) {
                    try { token = decodeURIComponent(m[1]); } catch (e) { token = m[1]; }
                }
            }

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

                    const newUrl = url.origin + url.pathname;
                    window.history.replaceState({}, '', newUrl);

                    utils.showScreen('mainApp');
                    return;
                }
            }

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
        // activar item en sidebar
        document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
        const el = document.getElementById('cotizar-vida'); if (el) el.classList.add('active');
        utils.loadModule('vida');
        if (elements.mainNav) elements.mainNav.classList.remove('active'); 
    },

    handleCotizarSepelio() {
        document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
        const el = document.getElementById('cotizar-sepelio'); if (el) el.classList.add('active');
        utils.loadModule('sepelio');
        if (elements.mainNav) elements.mainNav.classList.remove('active'); 
    }

    ,
    handleMiPerfil() {
        document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
        const el = document.getElementById('mi-perfil'); if (el) el.classList.add('active');

        // Render simple profile in content-area
        const user = appState.user || utils.getUser();
        const html = `
            <div class="user-box">
                <h3>Mi Perfil</h3>
                <div class="user-info-main">
                    <div class="info-row"><div class="info-label">ID:</div><div class="info-value">${user?.id ?? '-'}</div></div>
                    <div class="info-row"><div class="info-label">Nombre:</div><div class="info-value">${user?.nombre ?? '-'}</div></div>
                    <div class="info-row"><div class="info-label">Perfil:</div><div class="info-value">${user?.perfil ?? '-'}</div></div>
                    <div class="info-row"><div class="info-label">Email:</div><div class="info-value">${user?.mail ?? '-'}</div></div>
                </div>
            </div>
        `;
        if (elements.contentArea) elements.contentArea.innerHTML = html;
    }
};

// Inicialización de la aplicación
function initApp() {
    console.log('Iniciando TPApp...');
    
    // Verificar que los elementos críticos existen
    if (!elements.loadingScreen || !elements.loginScreen || !elements.mainAppScreen) {
        console.error('Error: Faltan pantallas principales en el DOM');
        return;
    }
    
    // Agregar event listeners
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
    // Sidebar profile
    const miPerfilEl = document.getElementById('mi-perfil');
    if (miPerfilEl) miPerfilEl.addEventListener('click', handlers.handleMiPerfil);

    // Manejar tecla Enter
    if (elements.userIdInput) {
        elements.userIdInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (elements.passwordInput) elements.passwordInput.focus();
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
    }, 1000); 

    console.log('TPApp inicializada correctamente');
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
} else {
    initApp();
}

window.addEventListener('error', (event) => {
    console.error('Error global:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Promesa rechazada no manejada:', event.reason);
    event.preventDefault();
});

if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    window.TPApp = {
        state: appState,
        utils: utils,
        api: api,
        handlers: handlers
    };
}