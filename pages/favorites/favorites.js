// pages/favorites/favorites.js

document.addEventListener("DOMContentLoaded", () => {
	const container = document.getElementById("favorites-list");
	if (!container) return;

	const emptyState = container.querySelector(".empty-favorites");

	function getFavorites() {
		return JSON.parse(localStorage.getItem("favorites") || "[]");
	}

	function getCart() {
		return JSON.parse(localStorage.getItem("cart") || "[]");
	}

	function saveCart(cart) {
		localStorage.setItem("cart", JSON.stringify(cart));
	}

	// Универсальная функция добавления в корзину
	window.addToCart = (id) => {
		// Ищем товар в избранном
		const favorites = getFavorites();
		const product = favorites.find((f) => f.id == id);
		if (!product) return alert("Товар не найден!");

		let cart = getCart();
		const existing = cart.find((item) => item.id == id);
		if (existing) {
			existing.quantity += 1;
		} else {
			cart.push({ ...product, quantity: 1 });
		}
		saveCart(cart);
		alert(`Товар "${product.name}" добавлен в корзину!`);
	};

	function renderFavorites() {
		const favorites = getFavorites();

		if (!favorites.length) {
			emptyState.style.display = "flex";
			container.querySelectorAll(".favorite-item").forEach((c) => c.remove());
			return;
		}

		emptyState.style.display = "none";

		container.innerHTML = favorites
			.map(
				(fav) => `
        <div class="favorite-item" data-product-id="${fav.id}">
          <img src="${fav.image}" alt="${fav.name}" />
          <div class="favorite-item-info">
            <h3 class="favorite-item-title">${fav.name}</h3>
            <p class="favorite-item-price">${Number(fav.price).toLocaleString("ru-RU")} ₽</p>
            <div class="favorite-actions">
              <button class="btn-add-to-cart" onclick="addToCart(${fav.id})">В корзину</button>
              <button class="remove-favorite">&times;</button>
            </div>
          </div>
        </div>
      `
			)
			.join("");

		// Навешиваем обработчики на кнопки "Удалить" **после рендера**
		container.querySelectorAll(".remove-favorite").forEach((btn) => {
			btn.addEventListener("click", (e) => {
				const card = e.target.closest(".favorite-item");
				const id = card.dataset.productId;
				let favs = getFavorites();
				favs = favs.filter((f) => f.id != id);
				localStorage.setItem("favorites", JSON.stringify(favs));
				renderFavorites(); // ✅ Ререндерим после удаления
			});
		});
	}

	renderFavorites();
});
