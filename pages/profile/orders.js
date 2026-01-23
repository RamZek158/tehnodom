document.addEventListener("DOMContentLoaded", () => {
    const ordersList = document.getElementById("orders-list");

    // Функция отрисовки заказов
    function renderOrders() {
        // Читаем заказы из LocalStorage
        const orders = JSON.parse(localStorage.getItem("orders") || "[]");

        // Если заказов нет
        if (orders.length === 0) {
            ordersList.innerHTML = `
                <div class="no-orders">
                    <i class="fas fa-box-open" style="font-size: 48px; margin-bottom: 15px;"></i>
                    <p>История заказов пуста.</p>
                </div>
            `;
            return;
        }

        // Генерируем HTML
        ordersList.innerHTML = orders.map(order => `
            <div class="order-card">
                <div class="order-header">
                    <div>
                        <div class="order-id">Заказ №${order.id}</div>
                        <div class="order-date">${order.date} в ${order.time}</div>
                    </div>
                    <span class="order-status status-processing">${order.status}</span>
                </div>

                <div class="delivery-info">
                    <strong>Доставка:</strong> ${order.userInfo.address} (${order.userInfo.name})
                </div>
                <hr style="border: 0; border-top: 1px dashed #eee; margin: 10px 0;">

                <ul class="order-items-list">
                    ${order.items.map(item => `
                        <li class="order-item">
                            <span class="item-name">
                                ${item.name} <span style="color:#999;">x${item.quantity}</span>
                            </span>
                            <span>${(item.price * item.quantity).toLocaleString("ru-RU")} ₽</span>
                        </li>
                    `).join("")}
                </ul>

                <div class="order-footer">
                    <div class="order-total-wrapper">
                        <span>Итого:</span>
                        <span class="order-total">${order.totalPrice.toLocaleString("ru-RU")} ₽</span>
                    </div>
                    <!-- Кнопка удаления заказа -->
                    <button class="btn-received" data-id="${order.id}">
                        <i class="fas fa-check"></i> Заказ получен
                    </button>
                </div>
            </div>
        `).join("");

        // Вешаем обработчики на кнопки "Заказ получен"
        attachDeleteEvents();
    }

    function attachDeleteEvents() {
        const deleteButtons = document.querySelectorAll(".btn-received");
        
        deleteButtons.forEach(btn => {
            btn.addEventListener("click", (e) => {
                // Спрашиваем подтверждение (опционально)
                if(!confirm("Убрать этот заказ из истории?")) return;

                const orderId = e.target.closest("button").dataset.id;
                let orders = JSON.parse(localStorage.getItem("orders") || "[]");

                // Фильтруем массив, убирая заказ с нажатым ID
                // Обрати внимание: order.id - число, orderId (из dataset) - строка, поэтому используем !=
                orders = orders.filter(order => order.id != orderId);

                // Сохраняем обратно в LocalStorage
                localStorage.setItem("orders", JSON.stringify(orders));

                // Перерисовываем список
                renderOrders();
            });
        });
    }

    // Запускаем при загрузке
    renderOrders();
});