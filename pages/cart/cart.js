document.addEventListener("DOMContentLoaded", () => {
	const container = document.getElementById("cart-list");
	if (!container) return;

	const emptyState = container.querySelector(".empty-cart");

	function getCart() {
		return JSON.parse(localStorage.getItem("cart") || "[]");
	}

	function saveCart(cart) {
		localStorage.setItem("cart", JSON.stringify(cart));
	}

	function renderCart() {
		const cart = getCart();

		if (!cart.length) {
			emptyState.style.display = "flex";
			container.querySelectorAll(".cart-item").forEach((c) => c.remove());
			return;
		}

		emptyState.style.display = "none";

		container.innerHTML = cart
			.map(
				(item) => `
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
    `
			)
			.join("");

		// Удаление товара
		container.querySelectorAll(".remove-item").forEach((btn) => {
			btn.addEventListener("click", (e) => {
				const card = e.target.closest(".cart-item");
				const id = card.dataset.id;
				let cart = getCart();
				cart = cart.filter((i) => i.id != id);
				saveCart(cart);
				renderCart();
			});
		});

		// Уменьшение количества
		container.querySelectorAll(".decrease-qty").forEach((btn) => {
			btn.addEventListener("click", (e) => {
				const card = e.target.closest(".cart-item");
				const id = card.dataset.id;
				let cart = getCart();
				const item = cart.find((i) => i.id == id);
				if (item) {
					item.quantity = Math.max(1, item.quantity - 1);
					saveCart(cart);
					renderCart();
				}
			});
		});

		// Увеличение количества
		container.querySelectorAll(".increase-qty").forEach((btn) => {
			btn.addEventListener("click", (e) => {
				const card = e.target.closest(".cart-item");
				const id = card.dataset.id;
				let cart = getCart();
				const item = cart.find((i) => i.id == id);
				if (item) {
					item.quantity += 1;
					saveCart(cart);
					renderCart();
				}
			});
		});
	}

	renderCart();
});
