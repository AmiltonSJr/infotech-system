// Sistema de Autenticação InfoTech

// Credenciais padrão (em produção, isso viria de um backend)
const DEFAULT_USERS = [
    { username: 'admin', password: 'admin123', name: 'Administrador', role: 'admin' },
    { username: 'vendedor', password: 'venda123', name: 'Vendedor', role: 'user' }
];

// Inicialização
document.addEventListener('DOMContentLoaded', function() {
    // Se estiver na página de login
    if (document.getElementById('loginForm')) {
        initLogin();
    } else {
        // Verifica autenticação em outras páginas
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
        
        // Estado de loading
        btn.classList.add('loading');
        btn.innerHTML = 'Entrando...';
        
        // Simula delay de autenticação
        setTimeout(() => {
            const user = authenticate(username, password);
            
            if (user) {
                // Login bem-sucedido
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
                
                // Redireciona para dashboard
                window.location.href = 'index.html';
            } else {
                // Login falhou
                errorDiv.style.display = 'flex';
                btn.classList.remove('loading');
                btn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Entrar';
                
                // Limpa senha
                document.getElementById('password').value = '';
                document.getElementById('password').focus();
                
                // Esconde erro após 3 segundos
                setTimeout(() => {
                    errorDiv.style.display = 'none';
                }, 3000);
            }
        }, 800);
    });
    
    // Enter nos campos
    document.getElementById('username').addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            document.getElementById('password').focus();
        }
    });
}

// Autentica usuário
function authenticate(username, password) {
    return DEFAULT_USERS.find(u => 
        u.username === username && u.password === password
    );
}

// Verifica se usuário está logado
function checkAuth() {
    const session = localStorage.getItem('infotech_session') || 
                   sessionStorage.getItem('infotech_session');
    
    if (!session) {
        // Não está logado, redireciona para login
        window.location.href = 'login.html';
        return;
    }
    
    // Parse session data
    const userData = JSON.parse(session);
    
    // Atualiza UI com dados do usuário
    updateUserInterface(userData);
}

// Atualiza interface com dados do usuário
function updateUserInterface(userData) {
    // Atualiza nome do usuário na sidebar se existir
    const userNameElements = document.querySelectorAll('.user-info span');
    userNameElements.forEach(el => {
        if (el.textContent === 'Admin' && userData.name) {
            el.textContent = userData.name;
        }
    });
    
    // Adiciona botão de logout se não existir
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
    window.location.href = 'login.html';
}

// Toggle visibilidade da senha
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

// Verifica se sessão expirou (opcional - 8 horas)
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

// Verifica expiração a cada 30 minutos
setInterval(checkSessionExpiry, 30 * 60 * 1000);