// Sistema de Autenticação InfoTech

// Credenciais padrão
const DEFAULT_USERS = [
    { username: 'admin', password: 'admin123', name: 'Administrador', role: 'admin' },
    { username: 'vendedor', password: 'venda123', name: 'Vendedor', role: 'user' }
];

// Detecta se está na raiz ou na pasta pages
const isRoot = !window.location.pathname.includes('/pages/');
const BASE_PATH = isRoot ? '' : '../';

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    if (document.getElementById('loginForm')) {
        initLogin();
    } else {
        checkAuth();
    }
});

// Inicializa página de login
function initLogin() {
    const form = document.getElementById('loginForm');
    const errorDiv = document.getElementById('errorMessage');
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        const btn = form.querySelector('.btn-login');
        
        btn.classList.add('loading');
        btn.innerHTML = 'Entrando...';
        
        setTimeout(() => {
            const user = authenticate(username, password);
            
            if (user) {
                const sessionData = {
                    username: user.username,
                    name: user.name,
                    role: user.role,
                    loginTime: new Date().toISOString()
                };
                
                if (rememberMe) {
                    localStorage.setItem('infotech_session', JSON.stringify(sessionData));
                } else {
                    sessionStorage.setItem('infotech_session', JSON.stringify(sessionData));
                }
                
                // Redireciona para o dashboard na pasta pages
                window.location.href = 'pages/dash.html';
            } else {
                errorDiv.style.display = 'flex';
                btn.classList.remove('loading');
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
                
                document.getElementById('password').value = '';
                document.getElementById('password').focus();
                
                setTimeout(() => {
                    errorDiv.style.display = 'none';
                }, 3000);
            }
        }, 800);
    });
}

// Autentica usuário
function authenticate(username, password) {
    return DEFAULT_USERS.find(u => 
        u.username === username && u.password === password
    );
}

// Verifica autenticação
function checkAuth() {
    const session = localStorage.getItem('infotech_session') || 
                   sessionStorage.getItem('infotech_session');
    
    if (!session) {
        // Redireciona para login na raiz
        window.location.href = '../index.html';
        return;
    }
    
    const userData = JSON.parse(session);
    updateUserInterface(userData);
}

// Atualiza interface
function updateUserInterface(userData) {
    const userNameElements = document.querySelectorAll('.user-info span');
    userNameElements.forEach(el => {
        if (el.textContent === 'Admin' && userData.name) {
            el.textContent = userData.name;
        }
    });
    
    const sidebar = document.querySelector('.sidebar');
    if (sidebar && !document.getElementById('logoutBtn')) {
        const logoutDiv = document.createElement('div');
        logoutDiv.style.cssText = 'position: absolute; bottom: 80px; left: 20px; right: 20px;';
        logoutDiv.innerHTML = `
            <button id="logoutBtn" class="btn btn-danger" style="width: 100%;">
                <i class="fas fa-sign-out-alt"></i> Sair
            </button>
        `;
        sidebar.appendChild(logoutDiv);
        
        document.getElementById('logoutBtn').addEventListener('click', logout);
    }
}

// Logout
function logout() {
    localStorage.removeItem('infotech_session');
    sessionStorage.removeItem('infotech_session');
    window.location.href = '../index.html';
}

// Toggle senha
function togglePassword() {
    const passwordInput = document.getElementById('password');
    const eyeIcon = document.getElementById('eyeIcon');
    
    if (passwordInput.type === 'password') {
        passwordInput.type = 'text';
        eyeIcon.classList.remove('fa-eye');
        eyeIcon.classList.add('fa-eye-slash');
    } else {
        passwordInput.type = 'password';
        eyeIcon.classList.remove('fa-eye-slash');
        eyeIcon.classList.add('fa-eye');
    }
}

// Verifica expiração
function checkSessionExpiry() {
    const session = localStorage.getItem('infotech_session') || 
                   sessionStorage.getItem('infotech_session');
    
    if (session) {
        const data = JSON.parse(session);
        const loginTime = new Date(data.loginTime);
        const now = new Date();
        const hoursDiff = (now - loginTime) / (1000 * 60 * 60);
        
        if (hoursDiff > 8) {
            logout();
        }
    }
}

setInterval(checkSessionExpiry, 30 * 60 * 1000);