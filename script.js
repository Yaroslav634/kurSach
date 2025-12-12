// Основные константы
const DATA = {
    models: [
        { id: 1, code: "ЩО-70", name: "Щит распределительный освещения", price: 450000 },
        { id: 2, code: "КСО-366", name: "Камера сборная одностороннего обслуживания", price: 520000 },
        { id: 3, code: "КРУ-28", name: "Комплектное распределительное устройство", price: 680000 },
        { id: 4, code: "ЩРН", name: "Щит распределительный низковольтный", price: 320000 }
    ],
    
    breakers: [
        { id: 1, type: "vacuum", name: "Вакуумный", price: 220000 },
        { id: 2, type: "sf6", name: "Элегазовый", price: 280000 },
        { id: 3, type: "air", name: "Воздушный", price: 180000 }
    ],
    
    options: [
        { id: 1, name: "Релейная защита", price: 180000 },
        { id: 2, name: "Система автоматизации", price: 300000 },
        { id: 3, name: "Внутреннее освещение", price: 25000 },
        { id: 4, name: "Обогрев", price: 25000 }
    ],
    
    ipCoefficients: {
        "IP20": 1.0,
        "IP31": 1.05,
        "IP44": 1.15,
        "IP54": 1.25
    }
};

let orders = JSON.parse(localStorage.getItem('orders')) || [];

function showPage(pageId) {
    const pages = document.querySelectorAll('.page');
    const links = document.querySelectorAll('.nav-link');
    
    pages.forEach(page => {
        page.classList.remove('active');
    });
    
    links.forEach(link => {
        link.classList.remove('active');
    });
    
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
        
        const link = document.querySelector(`a[href="#${pageId}"]`);
        if (link) {
            link.classList.add('active');
        }
        
        if (pageId === 'main') {
            calculatePrice();
        } else if (pageId === 'catalog') {
            loadCatalog();
        } else if (pageId === 'orders') {
            loadOrders();
        }
    }
}

function calculatePrice() {
    const modelSelect = document.getElementById('model');
    const quantityInput = document.getElementById('quantity');
    const ipSelect = document.getElementById('ip');
    
    const modelId = parseInt(modelSelect.value);
    const quantity = parseInt(quantityInput.value) || 1;
    const ip = ipSelect.value;
    
    const model = DATA.models.find(m => m.id === modelId);
    if (!model) return;
    
    let basePrice = model.price;
    
    let breakerPrice = 0;
    const breakerRadio = document.querySelector('input[name="breaker"]:checked');
    if (breakerRadio) {
        const breaker = DATA.breakers.find(b => b.id === parseInt(breakerRadio.value));
        if (breaker) breakerPrice = breaker.price;
    }
    
    let optionsPrice = 0;
    const checkboxes = document.querySelectorAll('input[name="options"]:checked');
    checkboxes.forEach(checkbox => {
        const option = DATA.options.find(o => o.id === parseInt(checkbox.value));
        if (option) optionsPrice += option.price;
    });
    
    const ipCoefficient = DATA.ipCoefficients[ip] || 1.0;
    
    const unitPrice = (basePrice + breakerPrice + optionsPrice) * ipCoefficient;
    const totalPrice = unitPrice * quantity;
    
    document.getElementById('baseCost').textContent = formatPrice(basePrice);
    document.getElementById('breakerCost').textContent = formatPrice(breakerPrice);
    document.getElementById('optionsCost').textContent = formatPrice(optionsPrice);
    document.getElementById('ipFactor').textContent = ipCoefficient.toFixed(2) + 'x';
    document.getElementById('unitCost').textContent = formatPrice(unitPrice);
    document.getElementById('totalCost').textContent = formatPrice(totalPrice);
}

function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU').format(Math.round(price)) + ' ₽';
}

function initializeForms() {
    const modelSelect = document.getElementById('model');
    DATA.models.forEach(model => {
        const option = document.createElement('option');
        option.value = model.id;
        option.textContent = `${model.code} - ${model.name}`;
        modelSelect.appendChild(option);
    });
    
    const breakerGroup = document.getElementById('breakerGroup');
    DATA.breakers.forEach(breaker => {
        const div = document.createElement('div');
        div.className = 'radio-item';
        div.innerHTML = `
            <input type="radio" id="breaker_${breaker.id}" 
                   name="breaker" value="${breaker.id}" 
                   ${breaker.id === 1 ? 'checked' : ''}>
            <label for="breaker_${breaker.id}">${breaker.name}</label>
        `;
        breakerGroup.appendChild(div);
    });
    
    const optionsGroup = document.getElementById('optionsGroup');
    DATA.options.forEach(option => {
        const div = document.createElement('div');
        div.className = 'checkbox-item';
        div.innerHTML = `
            <input type="checkbox" id="option_${option.id}" 
                   name="options" value="${option.id}">
            <label for="option_${option.id}">${option.name}</label>
        `;
        optionsGroup.appendChild(div);
    });
    
    document.getElementById('configForm').addEventListener('input', calculatePrice);
    document.getElementById('configForm').addEventListener('change', calculatePrice);
}

function loadCatalog() {
    const catalogGrid = document.getElementById('catalogGrid');
    catalogGrid.innerHTML = '';
    
    DATA.models.forEach(model => {
        const card = document.createElement('div');
        card.className = 'catalog-item';
        card.innerHTML = `
            <h3>${model.code}</h3>
            <p><strong>${model.name}</strong></p>
            <p>Цена: ${formatPrice(model.price)}</p>
            <button onclick="useInConfigurator(${model.id})">Использовать в конфигураторе</button>
        `;
        catalogGrid.appendChild(card);
    });
}

function useInConfigurator(modelId) {
    showPage('configurator');
    document.getElementById('model').value = modelId;
    calculatePrice();
}

function saveOrder() {
    const customer = document.getElementById('customer').value;
    const contact = document.getElementById('contact').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    
    if (!customer || !contact || !email || !phone) {
        alert('Пожалуйста, заполните все обязательные поля');
        return;
    }
    
    const order = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        customer: customer,
        contact: contact,
        email: email,
        phone: phone,
        modelId: parseInt(document.getElementById('model').value),
        quantity: parseInt(document.getElementById('quantity').value),
        totalPrice: document.getElementById('totalCost').textContent
    };
    
    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    alert('Заявка успешно сохранена!');
    showPage('orders');
}

function loadOrders() {
    const ordersList = document.getElementById('ordersList');
    
    if (orders.length === 0) {
        ordersList.innerHTML = '<p>Нет сохранённых заявок</p>';
        return;
    }
    
    ordersList.innerHTML = '';
    
    orders.forEach(order => {
        const model = DATA.models.find(m => m.id === order.modelId);
        const date = new Date(order.timestamp);
        
        const card = document.createElement('div');
        card.className = 'order-card';
        card.innerHTML = `
            <h3>Заявка #${order.id.toString().slice(-6)}</h3>
            <p><strong>Дата:</strong> ${date.toLocaleDateString('ru-RU')}</p>
            <p><strong>Заказчик:</strong> ${order.customer}</p>
            <p><strong>Контакт:</strong> ${order.contact}</p>
            <p><strong>Модель:</strong> ${model ? model.code : 'Неизвестно'}</p>
            <p><strong>Количество:</strong> ${order.quantity} шт.</p>
            <p><strong>Стоимость:</strong> ${order.totalPrice}</p>
            <button onclick="deleteOrder(${order.id})">Удалить</button>
        `;
        ordersList.appendChild(card);
    });
}

function deleteOrder(orderId) {
    if (confirm('Удалить эту заявку?')) {
        orders = orders.filter(o => o.id !== orderId);
        localStorage.setItem('orders', JSON.stringify(orders));
        loadOrders();
    }
}

function clearAllOrders() {
    if (confirm('Удалить все заявки?')) {
        orders = [];
        localStorage.removeItem('orders');
        loadOrders();
    }
}

function exportOrders() {
    if (orders.length === 0) {
        alert('Нет заявок для экспорта');
        return;
    }
    
    const dataStr = JSON.stringify(orders, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const link = document.createElement('a');
    link.setAttribute('href', dataUri);
    link.setAttribute('download', `заявки_${new Date().toISOString().slice(0,10)}.json`);
    link.click();
}

function init() {
    initializeForms();
    calculatePrice();
    
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageId = this.getAttribute('href').slice(1);
            showPage(pageId);
        });
    });
    
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.addEventListener('submit', function(e) {
            e.preventDefault();
            alert('Сообщение отправлено!');
            this.reset();
        });
    }
}

document.addEventListener('DOMContentLoaded', init);