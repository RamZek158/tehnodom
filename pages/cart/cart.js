document.addEventListener("DOMContentLoaded", () => {
    const container = document.getElementById("cart-list");
    const summaryBlock = document.getElementById("cart-summary");
    const totalPriceEl = document.getElementById("total-price");
    const checkoutBtn = document.getElementById("checkout-btn");
    
    // Элементы модального окна
    const modal = document.getElementById("checkout-modal");
    const closeModalBtn = document.querySelector(".close-modal");
    const checkoutForm = document.getElementById("checkout-form");
    const modalTotalPrice = document.getElementById("modal-total-price");

    if (!container) return;

    const emptyStateHTML = `
        <div class="empty-cart" style="display: flex;">
            <i class="fas fa-shopping-cart"></i>
            <p>В корзине пока нет товаров</p>
            <a href="/" class="btn-primary">Перейти в каталог</a>
        </div>
    `;

    // --- ФУНКЦИИ КОРЗИНЫ ---

    function getCart() {
        return JSON.parse(localStorage.getItem("cart") || "[]");
    }

    function saveCart(cart) {
        localStorage.setItem("cart", JSON.stringify(cart));
    }

    function calculateTotalNumber(cart) {
        return cart.reduce((sum, item) => sum + (Number(item.price) * Number(item.quantity)), 0);
    }

    function calculateTotal(cart) {
        const total = calculateTotalNumber(cart);
        const formatted = total.toLocaleString("ru-RU") + " ₽";
        if (totalPriceEl) totalPriceEl.textContent = formatted;
        if (modalTotalPrice) modalTotalPrice.textContent = formatted;
        return total;
    }

    function renderCart() {
        const cart = getCart();

        if (!cart.length) {
            container.innerHTML = emptyStateHTML;
            if (summaryBlock) summaryBlock.style.display = "none";
            return;
        }

        if (summaryBlock) summaryBlock.style.display = "flex";
        calculateTotal(cart);

        container.innerHTML = cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <img src="${item.image}" alt="${item.name}" />
                <div class="cart-item-info">
                    <h3 class="cart-item-title">${item.name}</h3>
                    <p class="cart-item-price">${Number(item.price).toLocaleString("ru-RU")} ₽</p>
                    <div class="cart-actions">
                        <button class="decrease-qty">-</button>
                        <span class="quantity">${item.quantity}</span>
                        <button class="increase-qty">+</button>
                        <button class="remove-item">&times;</button>
                    </div>
                </div>
            </div>
        `).join("");

        attachEvents();
    }

    function attachEvents() {
        // Удаление
        container.querySelectorAll(".remove-item").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = e.target.closest(".cart-item").dataset.id;
                let cart = getCart().filter(i => i.id != id);
                saveCart(cart);
                renderCart();
            });
        });

        // Минус
        container.querySelectorAll(".decrease-qty").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = e.target.closest(".cart-item").dataset.id;
                let cart = getCart();
                const item = cart.find(i => i.id == id);
                if (item) {
                    item.quantity = Math.max(1, item.quantity - 1);
                    saveCart(cart);
                    renderCart();
                }
            });
        });

        // Плюс
        container.querySelectorAll(".increase-qty").forEach(btn => {
            btn.addEventListener("click", (e) => {
                const id = e.target.closest(".cart-item").dataset.id;
                let cart = getCart();
                const item = cart.find(i => i.id == id);
                if (item) {
                    item.quantity += 1;
                    saveCart(cart);
                    renderCart();
                }
            });
        });
    }

    // --- ЛОГИКА МОДАЛЬНОГО ОКНА ---

    // Открытие модалки
    if (checkoutBtn) {
        checkoutBtn.addEventListener("click", () => {
            modal.style.display = "flex";
            const cart = getCart();
            calculateTotal(cart); // Обновляем цену внутри модалки
        });
    }

    // Закрытие крестиком
    if (closeModalBtn) {
        closeModalBtn.addEventListener("click", () => {
            modal.style.display = "none";
        });
    }

    // Закрытие по клику вне окна
    window.addEventListener("click", (e) => {
        if (e.target === modal) {
            modal.style.display = "none";
        }
    });

    // ОФОРМЛЕНИЕ ЗАКАЗА (SUBMIT)
    if (checkoutForm) {
        checkoutForm.addEventListener("submit", (e) => {
            e.preventDefault(); // Остановить перезагрузку страницы

            const cart = getCart();
            if (cart.length === 0) return;

            // 1. Собираем данные
            const orderData = {
                id: Date.now(), // Уникальный ID заказа (временная метка)
                date: new Date().toLocaleDateString("ru-RU"),
                time: new Date().toLocaleTimeString("ru-RU"),
                userInfo: {
                    name: document.getElementById("name").value,
                    phone: document.getElementById("phone").value,
                    address: document.getElementById("address").value
                },
                items: cart,
                totalPrice: calculateTotalNumber(cart),
                status: "В обработке"
            };

            // 2. Получаем старые заказы и добавляем новый
            const orders = JSON.parse(localStorage.getItem("orders") || "[]");
            orders.unshift(orderData); // Добавляем в начало массива
            localStorage.setItem("orders", JSON.stringify(orders));

            // 3. Очищаем корзину
            localStorage.removeItem("cart");

            // 4. Закрываем модалку и редиректим
            modal.style.display = "none";
            alert("Заказ успешно оформлен!");
            window.location.href = "/pages/profile/orders.html";
        });
    }

    renderCart();
});