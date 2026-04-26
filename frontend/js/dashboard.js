document.addEventListener('DOMContentLoaded', () => {
    // Authentication Check
    const user = JSON.parse(localStorage.getItem('restroUser'));
    if (!user) {
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('userNameDisplay').textContent = user.name + ` (${user.role})`;

    // Logout
    document.getElementById('logoutBtn').addEventListener('click', () => {
        localStorage.removeItem('restroUser');
        window.location.href = 'index.html';
    });

    // View switching
    const sidebarItems = document.querySelectorAll('.sidebar-menu li[data-target]');
    const viewSections = document.querySelectorAll('.view-section');
    const viewTitle = document.getElementById('viewTitle');

    sidebarItems.forEach(item => {
        item.addEventListener('click', () => {
            // Remove active from all
            sidebarItems.forEach(i => i.classList.remove('active'));
            viewSections.forEach(s => s.classList.remove('active'));

            // Set current as active
            item.classList.add('active');
            const targetId = item.getAttribute('data-target');
            document.getElementById(targetId).classList.add('active');
            viewTitle.textContent = item.textContent;

            // Load specific data based on view
            if (targetId === 'menu-view') loadMenu();
            if (targetId === 'orders-view') loadOrders();
            if (targetId === 'reservations-view') loadReservations();
            if (targetId === 'dashboard-view') loadAnalytics();
        });
    });

    // --- Analytics ---
    async function loadAnalytics() {
        try {
            const data = await apiCall('/analytics');
            document.getElementById('totalOrdersStat').textContent = data.total_orders;
            document.getElementById('totalRevenueStat').textContent = `$${parseFloat(data.total_sales).toFixed(2)}`;
        } catch (e) {
            console.error("Failed to load analytics");
        }
    }

    // --- Menu Management ---
    async function loadMenu() {
        try {
            const menu = await apiCall('/menu');
            const tbody = document.getElementById('menuTableBody');
            tbody.innerHTML = '';
            menu.forEach(item => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${item.id}</td>
                    <td>${item.item_name}</td>
                    <td>${item.category}</td>
                    <td>$${parseFloat(item.price).toFixed(2)}</td>
                    <td>
                        <button class="btn btn-primary" style="padding: 0.3rem 0.5rem; font-size: 0.8rem;" onclick="deleteMenuItem(${item.id})">Delete</button>
                    </td>
                `;
                tbody.appendChild(tr);
            });
        } catch (e) {
            console.error("Failed to load menu");
        }
    }

    document.getElementById('saveMenuBtn').addEventListener('click', async () => {
        const item_name = document.getElementById('mName').value;
        const price = document.getElementById('mPrice').value;
        const category = document.getElementById('mCat').value;

        if (!item_name || !price || !category) return alert("Please fill all fields");

        try {
            await apiCall('/menu', 'POST', { item_name, price, category });
            document.getElementById('mName').value = '';
            document.getElementById('mPrice').value = '';
            document.getElementById('mCat').value = '';
            document.getElementById('addMenuForm').style.display = 'none';
            loadMenu(); // reload
        } catch (e) {
            alert("Error adding item");
        }
    });

    window.deleteMenuItem = async (id) => {
        if(confirm("Are you sure?")) {
            try {
                await apiCall(`/menu/${id}`, 'DELETE');
                loadMenu();
            } catch (e) {
                alert("Error deleting item");
            }
        }
    };

    let mockOrders = [];
    async function loadOrders() {
        try {
            const orders = await apiCall('/orders');
            if(!orders || orders.length === 0) throw new Error("empty");
            renderAdminOrders(orders);
        } catch (e) {
            console.warn("Failed to load orders from API. Using mock data.");
            if (mockOrders.length === 0) {
                mockOrders = [
                    { id: 101, table_no: 0, customer_name: 'John Doe', total_amount: 19.98, status: 'Pending' },
                    { id: 102, table_no: 5, customer_name: 'Walk-in', total_amount: 45.50, status: 'Served' }
                ];
            }
            renderAdminOrders(mockOrders);
        }
    }

    function renderAdminOrders(orders) {
        const tbody = document.getElementById('ordersTableBody');
        tbody.innerHTML = '';
        orders.forEach(order => {
            let statusClass = 'status-pending';
            if(order.status === 'Served') statusClass = 'status-served';
            if(order.status === 'Paid') statusClass = 'status-paid';

            const customerDisplay = order.customer_name ? order.customer_name : `Table ${order.table_no}`;

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>#${order.id}</td>
                <td>${customerDisplay}</td>
                <td>$${parseFloat(order.total_amount).toFixed(2)}</td>
                <td><span class="status-badge ${statusClass}">${order.status}</span></td>
                <td>
                    <select onchange="updateOrderStatus(${order.id}, this.value)" style="padding: 0.2rem; margin-right: 0.5rem; background: var(--dark-bg); color: white; border: 1px solid var(--border-color);">
                        <option value="Pending" ${order.status==='Pending'?'selected':''}>Pending</option>
                        <option value="Preparing" ${order.status==='Preparing'?'selected':''}>Preparing</option>
                        <option value="Served" ${order.status==='Served'?'selected':''}>Served</option>
                        <option value="Paid" ${order.status==='Paid'?'selected':''}>Paid</option>
                    </select>
                    <button class="btn btn-secondary" style="padding: 0.2rem 0.5rem;" onclick="generateBill(${order.id}, '${customerDisplay}', ${order.total_amount})">Bill</button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    }

    window.updateOrderStatus = async (id, status) => {
        try {
            await apiCall(`/orders/${id}/status`, 'PUT', { status });
            loadOrders();
        } catch (e) {
            alert("Error updating order status");
        }
    };

    // Placeholder for Add Order functionality for simplicity
    document.getElementById('openAddOrderBtn').addEventListener('click', () => {
        alert("In a full system, this would open a POS interface to select menu items. For now, you can add orders via API directly.");
    });

    // --- Reservations ---
    async function loadReservations() {
        try {
            const reservations = await apiCall('/reservations');
            const tbody = document.getElementById('reservationsTableBody');
            tbody.innerHTML = '';
            reservations.forEach(res => {
                const tr = document.createElement('tr');
                // Format date roughly
                const d = new Date(res.date).toLocaleDateString();
                tr.innerHTML = `
                    <td>${res.id}</td>
                    <td>${res.customer_name}</td>
                    <td>${d} at ${res.time}</td>
                    <td>Table ${res.table_no}</td>
                    <td>${res.status}</td>
                `;
                tbody.appendChild(tr);
            });
        } catch (e) {
            console.error("Failed to load reservations");
        }
    }

    // --- Billing ---
    window.generateBill = (id, customerInfo, amount) => {
        // Switch to billing tab
        document.querySelector('[data-target="billing-view"]').click();
        
        const container = document.getElementById('billContainer');
        const details = document.getElementById('billDetails');
        
        details.innerHTML = `
            <p><strong>Order ID:</strong> #${id}</p>
            <p><strong>Customer/Table:</strong> ${customerInfo}</p>
            <p><strong>Date:</strong> ${new Date().toLocaleString()}</p>
            <hr style="margin: 1rem 0;">
            <h3 style="text-align: right;">Total: $${parseFloat(amount).toFixed(2)}</h3>
        `;
        container.style.display = 'block';
    };

    // Load initial data for dashboard
    loadAnalytics();
});
