// Initial Mock Data
const defaultProducts = [
    { id: 1, name: 'Royal Oak Prestige', price: 2999, category: 'luxury', image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=600&q=80' },
    { id: 2, name: 'Aqua Speedmaster', price: 1450, category: 'sports', image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=600&q=80' },
    { id: 3, name: 'Tech Pro Series 7', price: 399, category: 'smart', image: 'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=600&q=80' },
    { id: 4, name: 'Classic Chrono Gold', price: 3500, category: 'luxury', image: 'https://images.unsplash.com/photo-1623998021446-45ca9e529a56?auto=format&fit=crop&w=600&q=80' },
    { id: 5, name: 'Divemaster 300', price: 890, category: 'sports', image: 'https://images.unsplash.com/photo-1548171915-e2e4ffc61725?auto=format&fit=crop&w=600&q=80' },
    { id: 6, name: 'Fitness Tracker Plus', price: 149, category: 'smart', image: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=600&q=80' }
];

const defaultSettings = {
    storeName: 'Chrono Elite',
    whatsapp: '1234567890',
    welcomeMsg: 'Welcome! Reply with a number to get answers:\n1. Watch Prices\n2. Shipping Details\n3. Warranty Info',
    autoReply: 'Thank you for your message. An agent will get back to you shortly.',
    botKeywords: {
        '1': 'Our watches range from $149 for smart fitness trackers to over $3,500 for our luxury collections.',
        '2': 'We offer free global shipping on all orders over $500.',
        '3': 'All luxury watches come with a 5-year international warranty.'
    }
};

// Application State Tracking
let state = {
    products: [],
    settings: {},
    orders: []
};

// Initialize App
function initApp() {
    loadState();
    renderProducts('all');
    setupEventListeners();
    initChatbot();
    updateWhatsAppLink();
}

// Load State from LocalStorage or use defaults
function loadState() {
    // Products
    const storedProducts = localStorage.getItem('chrono_products');
    if (storedProducts) {
        state.products = JSON.parse(storedProducts);
    } else {
        state.products = [...defaultProducts];
        localStorage.setItem('chrono_products', JSON.stringify(state.products));
    }

    // Settings
    const storedSettings = localStorage.getItem('chrono_settings');
    if (storedSettings) {
        state.settings = JSON.parse(storedSettings);
    } else {
        state.settings = { ...defaultSettings };
        localStorage.setItem('chrono_settings', JSON.stringify(state.settings));
    }

    // Orders
    const storedOrders = localStorage.getItem('chrono_orders');
    if (storedOrders) {
        state.orders = JSON.parse(storedOrders);
    } else {
        state.orders = [];
        localStorage.setItem('chrono_orders', JSON.stringify(state.orders));
    }
}

// Update WhatsApp Link and Store Name
function updateWhatsAppLink() {
    if (state.settings.storeName) {
        document.title = state.settings.storeName;
        const logos = document.querySelectorAll('.logo');
        logos.forEach(logo => {
            const parts = state.settings.storeName.split(' ');
            if (parts.length > 1) {
                logo.innerHTML = `${parts[0]} <span>${parts.slice(1).join(' ')}</span>`;
            } else {
                logo.innerHTML = state.settings.storeName;
            }
        });

        const footerTitle = document.querySelector('.footer-col h3');
        if (footerTitle) footerTitle.innerText = state.settings.storeName;

        const copyright = document.querySelector('.footer-bottom p');
        if (copyright) copyright.innerHTML = `&copy; ${new Date().getFullYear()} ${state.settings.storeName}. All rights reserved.`;
    }

    const whatsappBtn = document.getElementById('whatsappBtn');
    if (whatsappBtn) {
        // Remove non-numeric characters for phone number link
        const cleanNumber = state.settings.whatsapp.replace(/\D/g, '');
        whatsappBtn.href = `https://wa.me/${cleanNumber}`;
    }
}

// Render Products
function renderProducts(filter) {
    const grid = document.getElementById('productGrid');
    if (!grid) return;

    grid.innerHTML = '';

    const filteredProducts = filter === 'all'
        ? state.products
        : state.products.filter(p => p.category === filter);

    filteredProducts.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card animate-up';
        card.innerHTML = `
            <div class="product-img-wrapper">
                <span class="product-badge">${product.category}</span>
                <img src="${product.image}" alt="${product.name}" class="product-img">
            </div>
            <div class="product-info">
                <h3 class="product-title">${product.name}</h3>
                <div class="product-price">$${product.price}</div>
                <button class="order-btn" onclick="openOrderModal(${product.id})">Order Now</button>
            </div>
        `;
        grid.appendChild(card);
    });
}

// Event Listeners
function setupEventListeners() {
    // Filtering
    const filterBtns = document.querySelectorAll('.filter-btn');
    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                // Update active class
                filterBtns.forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');

                // Filter products
                renderProducts(e.target.dataset.filter);
            });
        });
    }

    // Modal
    const modal = document.getElementById('orderModal');
    const closeBtn = document.getElementById('closeModal');

    if (closeBtn && modal) {
        closeBtn.addEventListener('click', () => {
            modal.classList.remove('show');
            setTimeout(() => modal.style.display = 'none', 300); // Wait for transition
        });

        window.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.remove('show');
                setTimeout(() => modal.style.display = 'none', 300);
            }
        });
    }

    // Order Form
    const orderForm = document.getElementById('orderForm');
    if (orderForm) {
        orderForm.addEventListener('submit', handleOrderSubmit);
    }

    // Chatbot toggles
    const openChatBtn = document.getElementById('openChatbotBtn');
    const closeChatBtn = document.getElementById('chatbotToggleBtn');
    const chatbot = document.getElementById('chatbotContainer');
    const chatHeader = document.getElementById('chatbotHeader');

    if (openChatBtn && chatbot) {
        openChatBtn.addEventListener('click', () => {
            chatbot.classList.add('active');
        });
    }

    if (closeChatBtn && chatbot) {
        closeChatBtn.addEventListener('click', () => {
            chatbot.classList.remove('active');
        });
    }

    // Also allow clicking header to close
    if (chatHeader && chatbot) {
        chatHeader.addEventListener('click', (e) => {
            if (e.target === chatHeader || e.target.classList.contains('chatbot-title') || e.target.closest('.chatbot-title')) {
                chatbot.classList.remove('active');
            }
        });
    }

    // Chat Input
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendChatBtn');

    if (chatInput && sendBtn) {
        sendBtn.addEventListener('click', handleChatSubmit);
        chatInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') handleChatSubmit();
        });
    }
}

// Order Handling
function openOrderModal(productId) {
    const product = state.products.find(p => p.id === productId);
    if (!product) return;

    const modal = document.getElementById('orderModal');
    const preview = document.getElementById('selectedProductDetails');
    const idInput = document.getElementById('orderProductId');

    idInput.value = product.id;
    preview.innerHTML = `
        <img src="${product.image}" alt="${product.name}">
        <div>
            <h4>${product.name}</h4>
            <p style="color: var(--primary); font-weight: 600;">$${product.price}</p>
        </div>
    `;

    modal.style.display = 'flex';
    // Small delay to allow display flex to apply before opacity transition
    setTimeout(() => modal.classList.add('show'), 10);
}

function handleOrderSubmit(e) {
    e.preventDefault();

    const productId = parseInt(document.getElementById('orderProductId').value);
    const product = state.products.find(p => p.id === productId);

    const order = {
        id: 'ORD' + Math.floor(Math.random() * 100000),
        date: new Date().toISOString(),
        productName: product.name,
        productPrice: product.price,
        customerName: document.getElementById('customerName').value,
        customerPhone: document.getElementById('customerPhone').value,
        customerAddress: document.getElementById('customerAddress').value,
        status: 'Pending'
    };

    // Reload orders to get latest, add new, save back
    loadState();
    state.orders.push(order);
    localStorage.setItem('chrono_orders', JSON.stringify(state.orders));

    // Reset and close
    e.target.reset();
    const modal = document.getElementById('orderModal');
    modal.classList.remove('show');
    setTimeout(() => modal.style.display = 'none', 300);

    alert(`Order ${order.id} placed successfully!`);
}

// Chatbot Logic
function initChatbot() {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) return;

    // Clear and add welcome message
    messagesContainer.innerHTML = '';
    addChatMessage(state.settings.welcomeMsg, 'bot');
}

function handleChatSubmit() {
    const input = document.getElementById('chatInput');
    const msg = input.value.trim();
    if (!msg) return;

    // Add user message
    addChatMessage(msg, 'user');
    input.value = '';

    // Bot reply logic
    setTimeout(() => {
        let replyMsg = state.settings.autoReply;
        const lowerMsg = msg.toLowerCase();

        // Check keywords
        if (state.settings.botKeywords) {
            // First check for exact match
            if (state.settings.botKeywords[lowerMsg]) {
                replyMsg = state.settings.botKeywords[lowerMsg];
            } else {
                for (const [key, response] of Object.entries(state.settings.botKeywords)) {
                    if (lowerMsg.includes(key)) {
                        replyMsg = response;
                        break;
                    }
                }
            }
        }

        addChatMessage(replyMsg, 'bot');
    }, 600); // Fake delay
}

function addChatMessage(text, sender) {
    const messagesContainer = document.getElementById('chatbotMessages');
    if (!messagesContainer) return;

    const msgDiv = document.createElement('div');
    msgDiv.className = `chat-msg ${sender}`;
    msgDiv.textContent = text;

    messagesContainer.appendChild(msgDiv);

    // Auto scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Run init when DOM is loaded
document.addEventListener('DOMContentLoaded', initApp);
