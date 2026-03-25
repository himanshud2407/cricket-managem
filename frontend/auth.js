const API_URL = 'http://localhost:5000/api';

document.addEventListener('DOMContentLoaded', async () => {
    const authForm = document.getElementById('authForm');
    const toggleAuth = document.getElementById('toggleAuth');
    const registerFields = document.getElementById('registerFields');
    const formTitle = document.getElementById('formTitle');
    const submitBtn = document.getElementById('submitBtn');
    const toggleText = document.getElementById('toggleText');
    const errorDiv = document.getElementById('authError');

    // Get role from URL if present
    const urlParams = new URLSearchParams(window.location.search);
    const initialRole = urlParams.get('role') || 'user';
    
    let isRegistering = false;
    let authRole = initialRole;

    if (authRole === 'admin') {
        formTitle.innerText = 'Admin Login';
        const toggleContainer = document.getElementById('toggleAuth')?.parentElement;
        if (toggleContainer) toggleContainer.classList.add('hidden');
    }

    // Check if user is already logged in
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));
    
    if (token && window.location.pathname.includes('login.html')) {
        if (user?.role === 'admin') {
            window.location.href = 'admin.html';
        } else {
            window.location.href = 'index.html';
        }
    }

    if (toggleAuth) {
        toggleAuth.addEventListener('click', (e) => {
            e.preventDefault();
            isRegistering = !isRegistering;
            
            if (isRegistering) {
                registerFields.classList.remove('hidden');
                formTitle.innerText = 'Register';
                submitBtn.innerText = 'Register';
                toggleText.innerText = 'Already have an account?';
                toggleAuth.innerText = 'Login here';
            } else {
                registerFields.classList.add('hidden');
                formTitle.innerText = authRole === 'admin' ? 'Admin Login' : 'Login';
                submitBtn.innerText = 'Login';
                toggleText.innerText = "Don't have an account?";
                toggleAuth.innerText = 'Register here';
            }
            errorDiv.classList.add('hidden');
        });
    }

    if (authForm) {
        authForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const fullName = document.getElementById('fullName')?.value;
            const teamName = document.getElementById('teamName')?.value;

            errorDiv.classList.add('hidden');
            submitBtn.disabled = true;
            submitBtn.innerText = isRegistering ? 'Registering...' : 'Logging in...';

            try {
                const endpoint = isRegistering ? '/register' : '/login';
                const body = isRegistering 
                    ? { email, password, fullName, teamName } 
                    : { email, password };

                const response = await fetch(`${API_URL}${endpoint}`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(body)
                });

                const data = await response.json();

                if (response.ok) {
                    if (isRegistering) {
                        alert('Registration successful! Please login.');
                        window.location.reload();
                    } else {
                        localStorage.setItem('token', data.token);
                        localStorage.setItem('user', JSON.stringify(data.user));
                        
                        if (data.user.role === 'admin') {
                            window.location.href = 'admin.html';
                        } else {
                            window.location.href = 'index.html';
                        }
                    }
                } else {
                    throw new Error(data.message || 'An error occurred');
                }
            } catch (error) {
                console.error('Auth error:', error);
                errorDiv.innerText = error.message || 'An error occurred';
                errorDiv.classList.remove('hidden');
            } finally {
                submitBtn.disabled = false;
                submitBtn.innerText = isRegistering ? 'Register' : 'Login';
            }
        });
    }
});

function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = 'login.html';
}
