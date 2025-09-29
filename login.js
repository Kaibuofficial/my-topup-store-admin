document.addEventListener('DOMContentLoaded', () => {
    const CORRECT_USERNAME = 'Admin';
    const CORRECT_PASSWORD = 'Khoveiti8';
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            if (username === CORRECT_USERNAME && password === CORRECT_PASSWORD) {
                alert('Login successful!');
                window.location.href = 'index.html';
            } else {
                document.getElementById('error-message').textContent = 'Invalid username or password.';
            }
        });
    }
});