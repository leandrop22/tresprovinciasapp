// Manejador del menú móvil
const setupMobileNavigation = () => {
    const menuToggle = document.getElementById('menu-toggle');
    const appShell = document.querySelector('.app-shell');
    const sidebar = document.querySelector('.sidebar');
    
    if (!menuToggle || !appShell) return;
    
    // Toggle del menú hamburguesa
    menuToggle.addEventListener('click', (e) => {
        e.stopPropagation();
        const isActive = appShell.classList.toggle('menu-active');
        menuToggle.classList.toggle('menu-active', isActive);
        // console.log('Menu toggle:', isActive ? 'abierto' : 'cerrado');
    });

    // Cerrar menú al hacer clic fuera del sidebar (en el overlay)
    document.addEventListener('click', (e) => {
        if (appShell.classList.contains('menu-active')) {
            // Si el click no es en el sidebar ni en el botón toggle
            if (!e.target.closest('.sidebar') && !e.target.closest('.menu-toggle')) {
                appShell.classList.remove('menu-active');
                menuToggle.classList.remove('menu-active');
                // console.log('Menu cerrado: click en overlay');
            }
        }
    });

    // Cerrar menú al seleccionar una opción del sidebar
    if (sidebar) {
        sidebar.addEventListener('click', (e) => {
            const li = e.target.closest('li');
            const logo = e.target.closest('#sidebar-logo, .sidebar-logo, #sidebar-logo-wrapper, .sidebar-logo-wrapper');
            if (li || logo) {
                appShell.classList.remove('menu-active');
                menuToggle.classList.remove('menu-active');
                // console.log('Menu cerrado: navegación o click en logo');
            }
        });
    }
};

// Función para cerrar el menú móvil desde app.js
window.closeMobileMenu = () => {
    const menuToggle = document.getElementById('menu-toggle');
    const appShell = document.querySelector('.app-shell');
    
    if (menuToggle && appShell) {
        menuToggle.classList.remove('menu-active');
        appShell.classList.remove('menu-active');
    }
};

// Inicializar cuando el DOM esté listo
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', setupMobileNavigation);
} else {
    setupMobileNavigation();
}

// Exportar la función para usarla en app.js
window.setupMobileNavigation = setupMobileNavigation;