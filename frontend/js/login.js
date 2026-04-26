document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    // Demo Buttons for easy access
    document.getElementById('demoCustomerBtn')?.addEventListener('click', () => {
        const mockUser = { id: 2, name: 'John Doe', role: 'Customer', email: 'user@restro.com' };
        localStorage.setItem('restroUser', JSON.stringify(mockUser));
        window.location.href = 'customer.html';
    });

    document.getElementById('demoAdminBtn')?.addEventListener('click', () => {
        const mockUser = { id: 1, name: 'Admin User', role: 'Admin', email: 'admin@restro.com' };
        localStorage.setItem('restroUser', JSON.stringify(mockUser));
        window.location.href = 'dashboard.html';
    });

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;

            try {
                // Try real API first
                const response = await apiCall('/login', 'POST', { email, password });
                if (response.success) {
                    localStorage.setItem('restroUser', JSON.stringify(response.user));
                    if(response.user.role === 'Customer') window.location.href = 'customer.html';
                    else window.location.href = 'dashboard.html';
                }
            } catch (error) {
                // Fallback to mock login if DB fails
                console.warn("DB login failed, using fallback.");
                if (email.includes('user')) {
                    localStorage.setItem('restroUser', JSON.stringify({ id: 2, name: 'John Doe', role: 'Customer' }));
                    window.location.href = 'customer.html';
                } else {
                    localStorage.setItem('restroUser', JSON.stringify({ id: 1, name: 'Admin', role: 'Admin' }));
                    window.location.href = 'dashboard.html';
                }
            }
        });
    }
});
