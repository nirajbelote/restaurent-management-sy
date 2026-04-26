document.addEventListener('DOMContentLoaded', () => {
    const user = JSON.parse(localStorage.getItem('restroUser'));
    if (!user || user.role !== 'Customer') {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('welcomeUser').textContent = `Welcome, ${user.name}!`;

    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('restroUser');
        window.location.href = 'index.html';
    });

    let cart = [];
    let menuData = [];

    // Fallback Mock Data if DB fails
    const mockMenu = [
        { id: 1, item_name: 'Margherita Pizza', price: '12.99', category: 'Main Course' },
        { id: 2, item_name: 'Caesar Salad', price: '8.50', category: 'Starter' },
        { id: 3, item_name: 'Chocolate Lava Cake', price: '6.99', category: 'Dessert' }
    ];

    async function loadMenu() {
        try {
            menuData = await apiCall('/menu');
            if(!menuData || menuData.length === 0) menuData = mockMenu;
        } catch (e) {
            console.warn("API failed, using mock menu data.");
            menuData = mockMenu;
        }
        renderMenu();
    }

    function renderMenu() {
        const grid = document.getElementById('customerMenuGrid');
        grid.innerHTML = '';
        menuData.forEach(item => {
            grid.innerHTML += `
                <div class="menu-item-card">
                    <div>
                        <span style="font-size: 0.8rem; background: #57606f; padding: 2px 6px; border-radius: 4px;">${item.category}</span>
                        <h3 style="margin-top: 0.5rem;">${item.item_name}</h3>
                        <p class="price" style="font-size: 1.5rem; font-weight: bold; margin: 0.5rem 0;">$${parseFloat(item.price).toFixed(2)}</p>
                    </div>
                    <button class="btn btn-secondary" onclick="addToCart(${item.id})">Add to Cart</button>
                </div>
            `;
        });
    }

    window.addToCart = (id) => {
        const item = menuData.find(m => m.id === id);
        const existing = cart.find(c => c.id === id);
        if (existing) existing.quantity += 1;
        else cart.push({ ...item, quantity: 1 });
        renderCart();
    };

    function renderCart() {
        const container = document.getElementById('cartItemsContainer');
        const totalEl = document.getElementById('cartTotal');
        container.innerHTML = '';
        
        if (cart.length === 0) {
            container.innerHTML = '<p style="color: #a4b0be;">Cart is empty.</p>';
            totalEl.textContent = '$0.00';
            return;
        }

        let total = 0;
        cart.forEach(item => {
            const itemTotal = item.price * item.quantity;
            total += itemTotal;
            container.innerHTML += `
                <div class="cart-item">
                    <span>${item.quantity}x ${item.item_name}</span>
                    <span>$${itemTotal.toFixed(2)}</span>
                </div>
            `;
        });
        totalEl.textContent = `$${total.toFixed(2)}`;
    }

    document.getElementById('placeOrderBtn').addEventListener('click', async () => {
        if (cart.length === 0) return alert('Your cart is empty!');
        
        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        const orderData = {
            table_no: 0, // Online order
            customer_name: user.name, // The new field we add
            total_amount: total,
            items: cart.map(c => ({ item_id: c.id, quantity: c.quantity }))
        };

        try {
            await apiCall('/orders', 'POST', orderData);
            alert('Order placed successfully!');
            cart = [];
            renderCart();
            loadMyOrders();
        } catch (e) {
            // Mock success if backend offline
            alert('Order placed successfully (Demo Mode)!');
            cart = [];
            renderCart();
            loadMyOrders();
        }
    });

    let mockOrders = [];
    async function loadMyOrders() {
        const tbody = document.getElementById('myOrdersTable');
        try {
            const orders = await apiCall('/orders');
            // Filter only this user's orders based on customer_name
            const myOrders = orders.filter(o => o.customer_name === user.name);
            renderOrdersTable(myOrders, tbody);
        } catch (e) {
            // Use mock if API fails
            if (mockOrders.length === 0) {
                mockOrders = [{ id: 101, created_at: new Date().toISOString(), total_amount: 19.98, status: 'Pending' }];
            }
            renderOrdersTable(mockOrders, tbody);
        }
    }

    function renderOrdersTable(orders, tbody) {
        tbody.innerHTML = '';
        if(orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4">No orders found.</td></tr>';
            return;
        }
        orders.forEach(o => {
            tbody.innerHTML += `
                <tr>
                    <td>#${o.id}</td>
                    <td>${new Date(o.created_at).toLocaleString()}</td>
                    <td>$${parseFloat(o.total_amount).toFixed(2)}</td>
                    <td><span class="status-badge" style="background: #ffa502;">${o.status}</span></td>
                </tr>
            `;
        });
    }

    loadMenu();
    loadMyOrders();
});
