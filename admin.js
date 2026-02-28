// Admin Application State
let adminState = {
    products: [],
    settings: {},
    orders: []
};

// Initialize Admin App
function initAdmin() {
    loadAdminState();
    setupNavigation();
    renderDashboard();
    renderOrders();
    renderProducts();
    populateSettings();
    setupForms();

    // Simple Clock
    setInterval(() => {
        document.getElementById('currentTime').innerText = new Date().toLocaleString();
    }, 1000);
}

// Load State from LocalStorage
function loadAdminState() {
    const p = localStorage.getItem('chrono_products');
    adminState.products = p ? JSON.parse(p) : [];

    const s = localStorage.getItem('chrono_settings');
    adminState.settings = s ? JSON.parse(s) : {};

    const o = localStorage.getItem('chrono_orders');
    adminState.orders = o ? JSON.parse(o) : [];
}

// Navigation Logic
function setupNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.section');

    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            // Update Active Nav
            navItems.forEach(n => n.classList.remove('active'));
            e.currentTarget.classList.add('active');

            // Update Active Section
            const targetId = e.currentTarget.dataset.target;
            sections.forEach(s => s.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');

            // Refresh data when navigating
            loadAdminState();
            if (targetId === 'dashboard') renderDashboard();
            if (targetId === 'orders') renderOrders();
            if (targetId === 'products') renderProducts();
        });
    });
}

// Render Dashboard
function renderDashboard() {
    // Stats
    document.getElementById('statTotalOrders').innerText = adminState.orders.length;
    document.getElementById('statTotalProducts').innerText = adminState.products.length;

    const revenue = adminState.orders.reduce((sum, order) => sum + (order.productPrice || 0), 0);
    document.getElementById('statTotalRevenue').innerText = `$${revenue.toLocaleString()}`;

    // Recent Orders (Last 5)
    const recentBody = document.getElementById('recentOrdersBody');
    recentBody.innerHTML = '';

    // Sort orders by newest first
    const sortedOrders = [...adminState.orders].reverse().slice(0, 5);

    if (sortedOrders.length === 0) {
        recentBody.innerHTML = '<tr><td colspan="4" style="text-align:center; color: var(--text-muted);">No orders yet</td></tr>';
        return;
    }

    sortedOrders.forEach(order => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${order.id}</strong></td>
            <td>${order.customerName}</td>
            <td>${order.productName}</td>
            <td class="text-primary">$${order.productPrice}</td>
        `;
        recentBody.appendChild(tr);
    });
}

// Render Orders Tab
function renderOrders() {
    const body = document.getElementById('allOrdersBody');
    body.innerHTML = '';

    const sortedOrders = [...adminState.orders].reverse();

    if (sortedOrders.length === 0) {
        body.innerHTML = '<tr><td colspan="7" style="text-align:center; padding: 30px; color: var(--text-muted);">No orders have been placed yet.</td></tr>';
        return;
    }

    sortedOrders.forEach(order => {
        const date = new Date(order.date).toLocaleDateString();
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${order.id}</strong></td>
            <td class="text-muted">${date}</td>
            <td>
                <div><i class="fas fa-user"></i> ${order.customerName}</div>
                <div class="text-muted" style="font-size:0.85rem;"><i class="fas fa-phone"></i> ${order.customerPhone}</div>
                <div class="text-muted" style="font-size:0.85rem;"><i class="fas fa-map-marker-alt"></i> ${order.customerAddress}</div>
            </td>
            <td>${order.productName}</td>
            <td class="text-primary font-bold">$${order.productPrice}</td>
            <td>
                <select class="status-select" onchange="updateOrderStatus('${order.id}', this.value)" style="padding: 6px; border-radius: 5px; background: rgba(15, 23, 42, 0.5); color: var(--text-light); border: 1px solid var(--border-color); width: 100%;">
                    <option value="Pending" ${(!order.status || order.status === 'Pending') ? 'selected' : ''}>Pending</option>
                    <option value="Approved" ${order.status === 'Approved' ? 'selected' : ''}>Approved</option>
                    <option value="Delivered" ${order.status === 'Delivered' ? 'selected' : ''}>Delivered</option>
                </select>
            </td>
            <td>
                <button class="edit-img-btn" onclick="deleteOrder('${order.id}')" style="color: #ef4444; border-color: #ef4444;">Delete</button>
            </td>
        `;
        body.appendChild(tr);
    });
}

// Update Order Status Handle
window.updateOrderStatus = function (orderId, newStatus) {
    const orderIndex = adminState.orders.findIndex(o => o.id === orderId);
    if (orderIndex !== -1) {
        adminState.orders[orderIndex].status = newStatus;
        localStorage.setItem('chrono_orders', JSON.stringify(adminState.orders));
    }
};

// Delete Order Handle
window.deleteOrder = function (orderId) {
    if (confirm('Are you sure you want to delete this order?')) {
        adminState.orders = adminState.orders.filter(o => o.id !== orderId);
        localStorage.setItem('chrono_orders', JSON.stringify(adminState.orders));
        renderOrders();
        renderDashboard();
    }
};

// Render Products Tab
function renderProducts() {
    const grid = document.getElementById('adminProductGrid');
    grid.innerHTML = '';

    adminState.products.forEach(product => {
        const div = document.createElement('div');
        div.className = 'admin-product-card';
        div.innerHTML = `
            <img src="${product.image}" alt="${product.name}">
            <div class="admin-product-info">
                <h4>${product.name}</h4>
                <p>$${product.price} | ${product.category}</p>
                <button class="edit-img-btn" onclick="openPhotoModal(${product.id}, '${product.image}')">Change Photo</button>
            </div>
        `;
        grid.appendChild(div);
    });
}

// Photo Modal
window.openPhotoModal = function (id, currentUrl) {
    document.getElementById('editProductId').value = id;
    document.getElementById('newPhotoUrl').value = currentUrl;
    document.getElementById('newPhotoFile').value = '';
    document.getElementById('editPhotoModal').classList.add('show');
};

// Forms and Settings
window.addKeywordReplyField = function (keyword = '', reply = '') {
    const list = document.getElementById('keywordRepliesList');
    if (!list) return;
    const div = document.createElement('div');
    div.style.display = 'flex';
    div.style.gap = '10px';
    div.style.marginBottom = '10px';
    div.innerHTML = `
        <input type="text" class="keyword-input" placeholder="Keyword (e.g., 1)" value="${keyword}" style="width: 30%; padding: 10px; border-radius: 5px; background: rgba(15,23,42,0.5); border: 1px solid var(--border-color); color: var(--text-light);">
        <input type="text" class="reply-input" placeholder="Reply Message" value="${reply}" style="width: 60%; padding: 10px; border-radius: 5px; background: rgba(15,23,42,0.5); border: 1px solid var(--border-color); color: var(--text-light);">
        <button type="button" class="btn" onclick="this.parentElement.remove()" style="width: 10%; background: #ef4444; padding: 10px; border: none; border-radius: 5px; color: white;"><i class="fas fa-trash"></i></button>
    `;
    list.appendChild(div);
};

function populateSettings() {
    if (adminState.settings.storeName) {
        document.getElementById('adminStoreName').value = adminState.settings.storeName;
        // Update Admin sidebar brand optionally
        const parts = adminState.settings.storeName.split(' ');
        const brand = document.querySelector('.sidebar-brand');
        if (brand) {
            brand.innerHTML = `${parts[0]}<span class="text-primary">${parts.length > 1 ? parts.slice(1).join(' ') : 'Admin'}</span>`;
        }
    }

    if (adminState.settings.whatsapp) {
        document.getElementById('adminWhatsapp').value = adminState.settings.whatsapp;
    }
    if (adminState.settings.welcomeMsg) {
        document.getElementById('adminWelcomeMsg').value = adminState.settings.welcomeMsg;
    }
    if (adminState.settings.autoReply) {
        document.getElementById('adminAutoReply').value = adminState.settings.autoReply;
    }

    const list = document.getElementById('keywordRepliesList');
    if (list) {
        list.innerHTML = '';
        if (adminState.settings.botKeywords) {
            for (const [key, val] of Object.entries(adminState.settings.botKeywords)) {
                addKeywordReplyField(key, val);
            }
        }
    }
}

function setupForms() {
    // Settings save
    document.getElementById('whatsappForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const storeName = document.getElementById('adminStoreName').value;
        const num = document.getElementById('adminWhatsapp').value;

        adminState.settings.storeName = storeName || 'Chrono Elite';
        adminState.settings.whatsapp = num;

        localStorage.setItem('chrono_settings', JSON.stringify(adminState.settings));

        // Update Admin sidebar brand immediately
        const parts = adminState.settings.storeName.split(' ');
        const brand = document.querySelector('.sidebar-brand');
        if (brand) {
            brand.innerHTML = `${parts[0]}<span class="text-primary">${parts.length > 1 ? parts.slice(1).join(' ') : 'Admin'}</span>`;
        }

        alert('General settings updated successfully! Store pages will reflect the new name.');
    });

    // Chatbot save
    document.getElementById('chatbotSettingForm').addEventListener('submit', (e) => {
        e.preventDefault();
        adminState.settings.welcomeMsg = document.getElementById('adminWelcomeMsg').value;
        adminState.settings.autoReply = document.getElementById('adminAutoReply').value;

        const keywords = {};
        const keywordInputs = document.querySelectorAll('.keyword-input');
        const replyInputs = document.querySelectorAll('.reply-input');

        keywordInputs.forEach((input, index) => {
            const tempKey = input.value.trim().toLowerCase();
            const tempVal = replyInputs[index].value.trim();
            if (tempKey && tempVal) {
                keywords[tempKey] = tempVal;
            }
        });
        adminState.settings.botKeywords = keywords;

        localStorage.setItem('chrono_settings', JSON.stringify(adminState.settings));

        // Also update main state if testing on same page
        if (typeof state !== 'undefined') {
            state.settings = adminState.settings;
        }

        alert('Chatbot settings updated successfully! Please refresh the main store page to see changes.');
    });

    // Photo edit save
    document.getElementById('editPhotoForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const id = parseInt(document.getElementById('editProductId').value);
        const urlInput = document.getElementById('newPhotoUrl').value;
        const fileInput = document.getElementById('newPhotoFile').files[0];

        const saveImage = (newImage) => {
            const productIndex = adminState.products.findIndex(p => p.id === id);
            if (productIndex !== -1) {
                adminState.products[productIndex].image = newImage;
                localStorage.setItem('chrono_products', JSON.stringify(adminState.products));
                document.getElementById('editPhotoModal').classList.remove('show');
                renderProducts();
                alert('Product photo changed successfully!');
            }
        };

        if (fileInput) {
            const reader = new FileReader();
            reader.onload = function (event) {
                saveImage(event.target.result);
            };
            reader.readAsDataURL(fileInput);
        } else if (urlInput) {
            saveImage(urlInput);
        } else {
            alert('Please provide an image URL or upload a file.');
        }
    });
}

// Run init
document.addEventListener('DOMContentLoaded', initAdmin);
