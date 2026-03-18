const ADMIN_PASSWORD = 'admin123';
const ADMIN_SESSION_KEY = 'dyfi_admin_authenticated';

document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('adminLoginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleAdminLogin);
    }

    checkAdminAuth();
});

function handleAdminLogin(e) {
    e.preventDefault();

    const password = document.getElementById('adminPassword').value;
    const errorMessage = document.getElementById('errorMessage');
    const successMessage = document.getElementById('successMessage');

    if (password === ADMIN_PASSWORD) {
        sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
        successMessage.textContent = 'Login successful! Redirecting...';
        successMessage.style.display = 'block';
        
        setTimeout(() => {
            window.location.href = 'admin.html';
        }, 1500);
    } else {
        errorMessage.textContent = 'Invalid password. Please try again.';
        errorMessage.style.display = 'block';
        document.getElementById('adminPassword').value = '';
        
        setTimeout(() => {
            errorMessage.style.display = 'none';
        }, 3000);
    }
}

function isAdminAuthenticated() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
}

function checkAdminAuth() {
    const currentPage = window.location.pathname;
    
    if (currentPage.includes('admin.html') && !isAdminAuthenticated()) {
        window.location.href = 'admin-login.html';
    }
}

function logoutAdmin() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    window.location.href = 'index.html';
}

function showAdminLink() {
    if (isAdminAuthenticated()) {
        const adminLinks = document.querySelectorAll('.admin-link');
        adminLinks.forEach(link => {
            link.style.display = 'inline-block';
        });
    }
}

document.addEventListener('DOMContentLoaded', function() {
    showAdminLink();
});
