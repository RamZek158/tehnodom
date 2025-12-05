// js/modules/search.js
const API_BASE = "http://localhost:3001";

export function initLiveSearch() {
	const input = document.querySelector(".search-input");
	const dropdown = document.getElementById("search-dropdown");
	if (!input || !dropdown) return console.warn("Поиск не найден");

	let timer;

	input.addEventListener("input", () => {
		clearTimeout(timer);
		const query = input.value.trim();
		if (!query) {
			dropdown.style.display = "none";
			dropdown.innerHTML = "";
			return;
		}
		dropdown.innerHTML = '<div class="search-item" style="justify-content:center;color:#999;">Поиск...</div>';
		dropdown.style.display = "block";
		timer = setTimeout(() => performSearch(query, dropdown), 300);
	});

	input.addEventListener("focus", () => {
		if (input.value.trim() && dropdown.innerHTML) dropdown.style.display = "block";
	});

	document.addEventListener("click", (e) => {
		if (!e.target.closest(".search-section")) dropdown.style.display = "none";
	});
}

async function performSearch(query, dropdown) {
	try {
		const res = await fetch(`${API_BASE}/api/search?q=${encodeURIComponent(query)}`);
		if (!res.ok) throw new Error("Ошибка сервера");

		const products = await res.json();
		if (!products.length) {
			dropdown.innerHTML = '<div class="search-item" style="justify-content:center;color:#999;">Ничего не найдено</div>';
			return;
		}

		dropdown.innerHTML = products
			.slice(0, 7)
			.map(
				(p) => `
            <div class="search-item" onclick="location.href='/pages/product/product.html?id=${p.id}'" style="cursor:pointer;">
                <img src="${p.image || "/images/no-image.png"}" loading="lazy" alt="${p.name}">
                <div style="flex:1;">
                    <div class="search-item-title">${p.name}</div>
                    <div class="search-item-price">${Number(p.price).toLocaleString("ru-RU")} ₽</div>
                </div>
            </div>
        `
			)
			.join("");
	} catch (err) {
		dropdown.innerHTML = '<div class="search-item" style="color:#e60000;">Ошибка</div>';
	}
}
