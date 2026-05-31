// TPPD Authentication & API Handler

// Auto-detect API URL based on environment
const API_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api'
    : window.location.origin + '/api';

// Store token and user info
const TOKEN_KEY = 'tppd_token';
const USER_KEY = 'tppd_user';

// API Helper Function
async function apiCall(endpoint, method = 'GET', body = null) {
    const token = localStorage.getItem(TOKEN_KEY);
    
    const options = {
        method,
        headers: {
            'Content-Type': 'application/json'
        }
    };
    
    if (token) {
        options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    if (body) {
        options.body = JSON.stringify(body);
    }
    
    try {
        const response = await fetch(`${API_URL}${endpoint}`, options);
        const data = await response.json();
        
        if (!response.ok) {
            if (response.status === 401) {
                logout();
                window.location.href = 'index.html';
            }
            throw new Error(data.error || 'Request failed');
        }
        
        return data;
    } catch (error) {
        console.error('API Error:', error);
        throw error;
    }
}

// Check if user is authenticated
function checkAuth() {
    const token = localStorage.getItem(TOKEN_KEY);
    const user = getCurrentUser();
    
    if (!token || !user) {
        window.location.href = 'index.html';
        return false;
    }
    
    return true;
}

// Get current user
function getCurrentUser() {
    const userStr = localStorage.getItem(USER_KEY);
    if (userStr) {
        return JSON.parse(userStr);
    }
    return null;
}

// Update user info in sidebar
function updateUserInfo() {
    const user = getCurrentUser();
    if (user) {
        const userNameEl = document.querySelector('.user-name');
        const userRankEl = document.querySelector('.user-rank');
        const userAvatarEl = document.querySelector('.user-avatar');
        
        if (userNameEl) userNameEl.textContent = user.name || user.username;
        if (userRankEl) userRankEl.textContent = `Rank: ${user.rank}`;
        
        if (userAvatarEl) {
            if (user.profilePhoto) {
                userAvatarEl.textContent = '';
                userAvatarEl.style.backgroundImage = `url(${user.profilePhoto})`;
                userAvatarEl.style.backgroundSize = 'cover';
                userAvatarEl.style.backgroundPosition = 'center';
            } else {
                const rankEmojis = {
                    'Chief': '⭐⭐⭐',
                    'Deputy Chief': '⭐⭐',
                    'Captain': '⭐',
                    'Lieutenant': '🎖️',
                    'Master Sergeant': '🎖️',
                    'Staff Sergeant': '🎖️',
                    'Sergeant': '🎖️',
                    'Senior Corporal': '👮',
                    'Corporal': '👮',
                    'Senior Patrolman': '👮',
                    'Patrolman': '👮',
                    'Probationary Officer': '🆕'
                };
                userAvatarEl.textContent = rankEmojis[user.rank] || '👮';
            }
        }
        
        // Hide High Command items for non-high command
        if (!['Chief', 'Deputy Chief', 'Captain', 'Lieutenant'].includes(user.rank)) {
            document.querySelectorAll('.highcom-only').forEach(el => {
                el.style.display = 'none';
            });
        }
    }
}

// Login
async function login(username, password) {
    try {
        const response = await fetch(`${API_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.error || 'Login failed');
        }
        
        // Store token and user info
        localStorage.setItem(TOKEN_KEY, data.token);
        localStorage.setItem(USER_KEY, JSON.stringify(data.user));
        
        return data;
    } catch (error) {
        console.error('Login Error:', error);
        throw error;
    }
}

// Logout
function logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.href = 'index.html';
}

// Initialize login form
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const loginBtn = document.getElementById('loginBtn');
    const errorMessage = document.getElementById('errorMessage');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            
            if (loginBtn) {
                loginBtn.disabled = true;
                loginBtn.innerHTML = '<span class="loading"></span> Logging in...';
            }
            
            if (errorMessage) {
                errorMessage.style.display = 'none';
            }
            
            try {
                const data = await login(username, password);
                
                if (data.success) {
                    window.location.href = 'dashboard.html';
                }
            } catch (error) {
                if (errorMessage) {
                    errorMessage.textContent = error.message;
                    errorMessage.style.display = 'block';
                }
            } finally {
                if (loginBtn) {
                    loginBtn.disabled = false;
                    loginBtn.innerHTML = 'Access Handbook';
                }
            }
        });
    }
    
    // Logout buttons
    document.querySelectorAll('.btn-logout').forEach(button => {
        button.addEventListener('click', function() {
            if (confirm('Are you sure you want to logout?')) {
                logout();
            }
        });
    });
    
    // Update user info in sidebar on all pages
    if (!loginForm) {
        updateUserInfo();
    }
});

// Auto-logout on token expiration (simplified)
setInterval(function() {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token && window.location.pathname !== '/index.html') {
        // Only redirect if not on login page
        if (!window.location.pathname.includes('index.html')) {
            window.location.href = 'index.html';
        }
    }
}, 60000);
