// js/modules/categoryPage.js
const API_BASE = "http://localhost:3001";

// === Названия всех категорий и подкатегорий ===
const titleMap = {
	// Основные категории
	kitchen: "Кухонная техника",
	bathroom: "Стиральные и уборочные машины",
	climate: "Климатическая техника",
	electronics: "Телевизоры и электроника",

	// Подкатегории
	"kitchen-refrigerators": "Холодильники",
	"kitchen-dishwashers": "Посудомоечные машины",
	"kitchen-ovens": "Духовые шкафы",
	"kitchen-microwaves": "Микроволновки",
	"kitchen-hoods": "Вытяжки",

	"bathroom-washing-machines": "Стиральные машины",
	"bathroom-dryers": "Сушилки",
	"bathroom-vacuums": "Пылесосы",
	"bathroom-steam-cleaners": "Пароочистители",
	"bathroom-irons": "Утюги",

	"climate-air-conditioners": "Кондиционеры",
	"climate-heaters": "Обогреватели",
	"climate-humidifiers": "Увлажнители",
	"climate-fans": "Вентиляторы",
	"climate-purifiers": "Очистители воздуха",

	"electronics-tvs": "Телевизоры",
	"electronics-soundbars": "Саундбары",
	"electronics-projectors": "Проекторы",
	"electronics-monitors": "Мониторы",
	"electronics-speakers": "Колонки",
};

// === Структура подкатегорий для бокового меню ===
const subcategoriesMap = {
	kitchen: [
		{ slug: "refrigerators", name: "Холодильники" },
		{ slug: "dishwashers", name: "Посудомоечные машины" },
		{ slug: "ovens", name: "Духовые шкафы" },
		{ slug: "microwaves", name: "Микроволновки" },
		{ slug: "hoods", name: "Вытяжки" },
	],
	bathroom: [
		{ slug: "washing-machines", name: "Стиральные машины" },
		{ slug: "dryers", name: "Сушилки" },
		{ slug: "vacuums", name: "Пылесосы" },
		{ slug: "steam-cleaners", name: "Пароочистители" },
		{ slug: "irons", name: "Утюги" },
	],
	climate: [
		{ slug: "air-conditioners", name: "Кондиционеры" },
		{ slug: "heaters", name: "Обогреватели" },
		{ slug: "humidifiers", name: "Увлажнители" },
		{ slug: "fans", name: "Вентиляторы" },
		{ slug: "purifiers", name: "Очистители воздуха" },
	],
	electronics: [
		{ slug: "tvs", name: "Телевизоры" },
		{ slug: "soundbars", name: "Саундбары" },
		{ slug: "projectors", name: "Проекторы" },
		{ slug: "monitors", name: "Мониторы" },
		{ slug: "speakers", name: "Колонки" },
	],
};

// === Парсинг URL → категория + подкатегория ===
export function getCategoryFromPath() {
	let path = window.location.pathname
		.replace(/^\/pages\//, "")
		.replace(/\/product\.html.*$/, "")
		.replace(/\.html$/, "")
		.replace(/^\//, "");

	const parts = path.split("/").filter(Boolean);
	const mainSlug = parts[0] || "kitchen";
	const subSlug = parts[1] || null;
	const fullSlug = subSlug ? `${mainSlug}-${subSlug}` : mainSlug;

	// ✅ Правильная capitalize для slug'ов с дефисами
	const capitalize = (s) =>
		s
			.split("-")
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
			.join("-");

	const apiPath = subSlug ? `${capitalize(mainSlug)}/${capitalize(subSlug)}` : capitalize(mainSlug);

	return {
		displayName: titleMap[fullSlug] || capitalize(fullSlug.replace(/-/g, " ")),
		apiPath,
		mainSlug,
		subSlug,
		fullSlug,
	};
}

// === Загрузка товаров ===
export async function fetchProductsByCategory(apiPath) {
	const response = await fetch(`${API_BASE}/api/products/category/${apiPath}`);
	if (!response.ok) throw new Error(`Ошибка сервера: ${response.status}`);
	return await response.json();
}
// === Рендер бокового меню подкатегорий ===
export function renderSubcategories(mainSlug, currentSubSlug) {
	const sidebar = document.getElementById("subcategories-sidebar");
	if (!sidebar || !subcategoriesMap[mainSlug]) {
		sidebar && (sidebar.innerHTML = "");
		return;
	}

	const items = subcategoriesMap[mainSlug];

	sidebar.innerHTML = `
		<h2 class="sidebar-title">Подкатегории</h2>
		<ul class="subcategories-list">
			<li><a href="/pages/${mainSlug}" class="${!currentSubSlug ? "active" : ""}">Все товары</a></li>
			${items
				.map(
					(item) => `
				<li>
					<a href="/pages/${mainSlug}/${item.slug}" 
					   class="${currentSubSlug === item.slug ? "active" : ""}">
						${item.name}
					</a>
				</li>`
				)
				.join("")}
		</ul>
	`;
}

// === Рендер карточек товаров (с фиксом 404 и прыжков) ===
export function renderProducts(products) {
	const container = document.getElementById("products-container");
	container.innerHTML = "";

	if (!products || products.length === 0) {
		container.innerHTML = `
			<p style="grid-column: 1 / -1; text-align: center; padding: 100px 20px; font-size: 1.4em; color: #777;">
				Товаров в этой категории пока нет
			</p>`;
		return;
	}

	const cardsHTML = products
		.map(
			(p) => `
		<div class="card" data-product-id="${p.id}">
			<div class="card-image">
				<img src="${p.image || ""}" alt="${p.name}" loading="lazy" class="product-img">
			</div>
			<div class="card-content">
				<h3 class="product-name">${p.name}</h3>
				<p class="price">${Number(p.price).toLocaleString("ru-RU")} ₽</p>
				<div class="card-buttons">
					<button class="btn primary" onclick="event.stopPropagation(); addToCart(${p.id})">
						В корзину
					</button>
					<button class="btn favorite" onclick="event.stopPropagation(); addToFavorites(${p.id})">
						❤️
					</button>
				</div>
			</div>
		</div>`
		)
		.join("");

	container.innerHTML = cardsHTML;

	document.querySelectorAll(".card-image img").forEach((img) => {
		if (!img.src || img.src.includes("null")) {
			showPlaceholder(img);
			return;
		}
		if (img.complete && img.naturalHeight !== 0) {
			img.classList.add("loaded");
		} else {
			img.onload = () => img.classList.add("loaded");
			img.onerror = () => showPlaceholder(img);
		}
	});

	// Клик по карточке → модалка
	document.querySelectorAll(".card").forEach((card) => {
		card.addEventListener("click", (e) => {
			if (e.target.tagName === "BUTTON") return;
			const id = card.dataset.productId;
			const product = products.find((p) => p.id == id);
			product && openProductModal(product);
		});
	});
}

// массив избранного в localStorage
function getFavorites() {
	return JSON.parse(localStorage.getItem("favorites")) || [];
}

function saveFavorites(favs) {
	localStorage.setItem("favorites", JSON.stringify(favs));
}

window.addToFavorites = (id) => {
	fetch(`${API_BASE}/api/products/${id}`)
		.then((res) => res.json())
		.then((product) => {
			let favorites = getFavorites();
			if (favorites.some((f) => f.id == id)) {
				alert("Уже в избранном!");
				return;
			}
			favorites.push({
				id: product.id,
				name: product.name,
				price: product.price,
				image: product.image,
				description: product.description,
			});
			saveFavorites(favorites);
			alert("Добавлено в избранное!");
		})
		.catch((err) => console.error(err));
};

// === Заглушка вместо битой картинки ===
function showPlaceholder(img) {
	const div = document.createElement("div");
	div.className = "card-image-placeholder";
	div.innerHTML = `
		<i class="fas fa-image" style="font-size: 48px; color: #ccc;"></i>
		<div style="color: #aaa; margin-top: 8px;">Нет фото</div>
	`;
	img.replaceWith(div);
}

// === Ошибка загрузки ===
export function showError(message = "Не удалось загрузить товары") {
	document.getElementById("products-container").innerHTML = `
		<p style="grid-column: 1/-1; text-align: center; padding: 100px; color: #e74c3c; font-size: 1.4em;">
			${message}
		</p>
	`;
}

// === Заглушки для корзины и модалки (пока нет настоящих) ===
// Получение корзины из localStorage
function getCart() {
	return JSON.parse(localStorage.getItem("cart")) || [];
}

// Сохранение корзины в localStorage
function saveCart(cart) {
	localStorage.setItem("cart", JSON.stringify(cart));
}

// Функция добавления товара в корзину
window.addToCart = (id) => {
	const product = currentProducts.find((p) => p.id == id);
	if (!product) {
		alert("Товар не найден!");
		return;
	}

	let cart = getCart();

	// Проверяем, есть ли товар в корзине
	const existing = cart.find((item) => item.id == id);
	if (existing) {
		// Если есть, увеличиваем количество
		existing.quantity += 1;
	} else {
		// Если нет, добавляем новый объект с quantity
		cart.push({ ...product, quantity: 1 });
	}

	saveCart(cart);
	alert(`Товар "${product.name}" добавлен в корзину!`);
};
// ======== НАЧАЛО ДОБАВЛЕНИЯ ========

// Глобальный массив текущих товаров
let currentProducts = [];

// После загрузки товаров сохраняем их в currentProducts
// Если у тебя уже есть fetchProductsByCategory(...).then(products => renderProducts(products))
// добавь внутри then:
fetchProductsByCategory(getCategoryFromPath().apiPath)
	.then((products) => {
		currentProducts = products; // сохраняем для избранного
		renderProducts(products); // твой существующий рендер
	})
	.catch((err) => showError(err.message));

// Функция добавления в избранное
window.addToFavorites = (id) => {
	const product = currentProducts.find((p) => p.id == id);
	if (!product) return;

	let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

	if (favorites.some((f) => f.id == id)) {
		alert("Уже в избранном!");
		return;
	}

	favorites.push({
		id: product.id,
		name: product.name,
		price: product.price,
		image: product.image,
		description: product.description,
	});

	localStorage.setItem("favorites", JSON.stringify(favorites));
	alert("Добавлено в избранное!");
};

// Улучшенная модалка (заменяет alert)
window.openProductModal = (product) => {
	const modalHtml = `
    <div class="modal-overlay">
      <div class="modal-content">
        <button class="close-modal">✖</button>
        <img src="${product.image}" alt="${product.name}" />
        <h2>${product.name}</h2>
        <p>${Number(product.price).toLocaleString("ru-RU")} ₽</p>
        <p>${product.description || "Описание отсутствует"}</p>
      </div>
    </div>`;
	document.body.insertAdjacentHTML("beforeend", modalHtml);

	document.querySelector(".close-modal").addEventListener("click", () => {
		document.querySelector(".modal-overlay").remove();
	});
};

// ======== КОНЕЦ ДОБАВЛЕНИЯ ========
