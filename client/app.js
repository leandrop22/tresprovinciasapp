// ── Theme management ─────────────────────────────────────────────
const THEME_KEY = 'tp_theme';

function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(saved);
}

function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    const icon = document.getElementById('theme-icon');
    if (icon) {
        icon.className = theme === 'dark' ? 'fas fa-moon' : 'fas fa-sun';
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    applyTheme(current === 'dark' ? 'light' : 'dark');
}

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
    sidebarLogoWrapper: document.getElementById('sidebar-logo-wrapper'),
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
    themeToggle: document.getElementById('theme-toggle'),
    welcomeUserName: document.getElementById('welcome-user-name'),
    userIdMain: document.getElementById('user-id-main'),
    userNameFull: document.getElementById('user-name-full'),
    userProfileMain: document.getElementById('user-profile-main'),
    userEmailMain: document.getElementById('user-email-main'),
    userEmailRowMain: document.getElementById('user-email-row-main'),
    
    contentArea: document.getElementById('content-area'),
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
            // Auth screens y loading necesitan flex para centrar su contenido
            const flexScreens = ['loading', 'login', 'forgotPassword'];
            target.style.display = flexScreens.includes(screenName) ? 'flex' : 'block';
        }
        appState.currentScreen = screenName;
        // console.log('Pantalla actual:', screenName);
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
        const moduleUrl = `./moduls/${moduleName}.js?v=20250716c`;
        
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
            }),
            timeout: 10000
        });
    },

    async logout() {
        return await this.request('logout.php', {
            body: JSON.stringify({})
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
            // console.log('🚪 handleLogout: Iniciando cierre de sesión...');
            
            // Primero llamar al endpoint de logout para invalidar el token y eliminar la cookie
            try {
                const logoutResult = await api.logout();
                // console.log('🚪 handleLogout: Respuesta del servidor:', logoutResult);
            } catch (logoutError) {
                // console.error('⚠️ handleLogout: Error al llamar logout.php (continuando):', logoutError);
            }

            // Limpiar localStorage y estado local
            utils.removeUser();
            appState.user = null;
            appState.isLoggedIn = false;
            
            // Limpiar caches y storage para asegurar logout completo
            try { caches.keys().then(keys => keys.forEach(k => caches.delete(k))); } catch(e) {}
            try { sessionStorage.clear(); } catch(e) {}

            // console.log('✅ handleLogout: Estado local limpiado');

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
            // console.log('🔄 handleLogout: Recargando página en 800ms...');
            setTimeout(() => { 
                // console.log('🔄 Recargando ahora...');
                window.location.reload(true); // true fuerza recarga desde servidor
            }, 800);

        } catch (error) {
            // console.error('❌ handleLogout: Error en logout:', error);
            // Intentar recargar de todas formas
            setTimeout(() => { window.location.reload(true); }, 800);
        }
    },

    async checkAuth() {
        // Failsafe: si algo falla o el servidor tarda demasiado, mostrar login
        const failsafe = setTimeout(() => {
            if (appState.currentScreen === 'loading') {
                utils.showScreen('login');
            }
        }, 5000);

        try {
            const url = new URL(window.location.href);
            let token = null;

            if (window.location.hash) {
                const m = window.location.hash.match(/#t=([^&]+)/);
                if (m && m[1]) {
                    try { token = decodeURIComponent(m[1]); } catch (e) { token = m[1]; }
                }
            }
            if (!token) token = url.searchParams.get('t');

            if (token) {
                const tRes = await api.verifyByToken(token);
                if (tRes.success && tRes.user) {
                    appState.user = tRes.user;
                    appState.isLoggedIn = true;
                    utils.saveUser(tRes.user);
                    utils.displayUser(tRes.user);
                    window.history.replaceState({}, '', url.origin + url.pathname);
                    utils.showScreen('mainApp');
                    return;
                }
            }

            const savedUser = utils.getUser();
            if (savedUser) {
                try {
                    const result = await api.request('verify.php', {
                        body: JSON.stringify({ userId: savedUser.id }),
                        timeout: 4000
                    });
                    if (result.success) {
                        appState.user = result.user;
                        appState.isLoggedIn = true;
                        utils.displayUser(result.user);
                        utils.showScreen('mainApp');
                        return;
                    }
                } catch {
                    // servidor lento o caído — continuar
                }
                utils.removeUser();
            }

            // Verificar con cookie de sesión (Google login)
            if (document.cookie.includes('session_token')) {
                try {
                    const cookieResult = await api.request('verify.php', {
                        body: JSON.stringify({}),
                        timeout: 4000
                    });
                    if (cookieResult.success && cookieResult.user) {
                        appState.user = cookieResult.user;
                        appState.isLoggedIn = true;
                        utils.saveUser(cookieResult.user);
                        utils.displayUser(cookieResult.user);
                        utils.showScreen('mainApp');
                        return;
                    }
                } catch {
                    // sin sesión válida
                }
            }

            utils.showScreen('login');

        } catch (error) {
            utils.showScreen('login');
        } finally {
            clearTimeout(failsafe);
            appState.isLoading = false;
        }
    },

    // toggleMenu ya no se usa - el menú móvil se maneja en mobile-nav.js
    
    handleCotizarVida() {
        // activar item en sidebar
        document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
        const el = document.getElementById('cotizar-vida'); if (el) el.classList.add('active');
        utils.loadModule('vida');
        if (window.closeMobileMenu) window.closeMobileMenu();
    },

    handleCotizarSepelio() {
        document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
        const el = document.getElementById('cotizar-sepelio'); if (el) el.classList.add('active');
        utils.loadModule('sepelio');
        if (window.closeMobileMenu) window.closeMobileMenu();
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
        if (window.closeMobileMenu) window.closeMobileMenu();
    }
};

// Inicialización de la aplicación
function initApp() {
    initTheme();
    // console.log('%c🚀 TPApp INICIALIZADA - v20251021', 'background: #10b981; color: white; padding: 8px 16px; font-size: 14px; font-weight: bold;');
    // console.log('Iniciando TPApp...');
    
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
    if (elements.themeToggle) {
        elements.themeToggle.addEventListener('click', toggleTheme);
    }
    // El menú móvil se maneja completamente en mobile-nav.js
    // No agregar listener aquí para evitar doble click
    
    if (elements.cotizarVida) {
        elements.cotizarVida.addEventListener('click', handlers.handleCotizarVida);
    }
    if (elements.cotizarSepelio) {
        elements.cotizarSepelio.addEventListener('click', handlers.handleCotizarSepelio);
    }
    // Sidebar profile
    const miPerfilEl = document.getElementById('mi-perfil');
    if (miPerfilEl) {
        miPerfilEl.addEventListener('click', handlers.handleMiPerfil);
        // console.log('✅ Listener Mi Perfil agregado');
    }

    // Click en logo de sidebar para volver a la pantalla principal (funciona en mobile y desktop)
    const logoWrapper = document.getElementById('sidebar-logo-wrapper');
    const logoImg = document.getElementById('sidebar-logo');
    
    // console.log('🔍 Debug logo:', {
    //     wrapperExists: !!logoWrapper,
    //     imgExists: !!logoImg
    // });
    
    if (logoWrapper) {
        logoWrapper.addEventListener('click', function(e) {
            e.preventDefault();
            e.stopPropagation();
            // console.log('🏠 Logo WRAPPER clickeado - Volviendo al dashboard');
            
            // Reset a pantalla principal con héroe
            if (elements.contentArea) {
                const user = appState.user || utils.getUser() || {};
                elements.contentArea.innerHTML = `
                    <div class="hero" id="hero-area">
                        <div class="hero-inner">
                            <img src="assets/logo.png" alt="Tres Provincias" class="hero-logo" onerror="this.style.display='none'">
                            <h1>Bienvenido, <span id="welcome-user-name-2">${user.nombre || ''}</span></h1>
                            <p>Selecciona una opción del menú para comenzar.</p>
                        </div>
                    </div>
                    <div class="user-box">
                        <h3>Tus datos:</h3>
                        <div class="user-info-main">
                            <div class="info-row"><div class="info-label">ID:</div><div class="info-value">${user.id || '-'}</div></div>
                            <div class="info-row"><div class="info-label">Nombre:</div><div class="info-value">${user.nombre || '-'}</div></div>
                            <div class="info-row"><div class="info-label">Perfil:</div><div class="info-value">${user.perfil || '-'}</div></div>
                            <div class="info-row"><div class="info-label">Email:</div><div class="info-value">${user.mail || '-'}</div></div>
                        </div>
                    </div>
                `;
                // console.log('✅ Contenido del dashboard restaurado');
            }
            
            // Quitar clase active de todos los items del menú
            document.querySelectorAll('.sidebar-nav li').forEach(li => li.classList.remove('active'));
            
            // Cerrar menú móvil si está abierto
            if (window.closeMobileMenu) {
                window.closeMobileMenu();
                // console.log('✅ Menú móvil cerrado');
            }
        });
        // console.log('✅ Event listener agregado al logo wrapper');
    } else {
        console.error('❌ No se encontró el wrapper del logo');
    }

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
    }, 200);

    // console.log('TPApp inicializada correctamente');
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