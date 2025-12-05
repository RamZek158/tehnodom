// js/modules/catalog.js
const catalogData = {
	kitchen: {
		title: "Кухонная техника",
		items: {
			refrigerators: { name: "Холодильники", link: "/pages/kitchen/Refrigerators/product.html" },
			dishwashers: { name: "Посудомоечные машины", link: "/pages/kitchen/Dishwashers/product.html" },
			cooktops: { name: "Микроволновки", link: "/pages/kitchen/Microwaves/product.html" },
			ovens: { name: "Духовки", link: "/pages/kitchen/Ovens/product.html" },
			hoods: { name: "Вытяжки", link: "/pages/kitchen/Hoods/product.html" },
		},
	},
	bath: {
		title: "Чистота и уют",
		items: {
			wash: { name: "Стиральные машины", link: "/pages/bathroom/Washing-Machines/product.html" },
			dryers: { name: "Сушильные машины", link: "/pages/bathroom/Dryers/product.html" },
			vacuum: { name: "Пылесосы", link: "/pages/bathroom/Vacuum-Cleaners/product.html" },
			irons: { name: "Утюги", link: "/pages/bathroom/Irons/product.html" },
			steam: { name: "Пароочистители", link: "/pages/bathroom/Steam-Cleaners/product.html" },
		},
	},
	climate: {
		title: "Климат и уход",
		items: {
			ac: { name: "Кондиционеры", link: "/pages/Climate/Air-Conditioners/product.html" },
			heaters: { name: "Обогреватели", link: "/pages/Climate/Heaters/product.html" },
			humid: { name: "Увлажнители", link: "/pages/Climate/Humidifiers/product.html" },
			purifiers: { name: "Очистители воздуха", link: "/pages/Climate/Air-Purifiers/product.html" },
			fans: { name: "Вентиляторы", link: "/pages/Climate/Fans/product.html" },
		},
	},
	light: {
		title: "Освещение",
		items: {
			chandelier: { name: "Люстры", link: "/pages/Electronics/Chandeliers/product.html" },
			lamps: { name: "Светильники", link: "/pages/Electronics/Lamps/product.html" },
			desk: { name: "Настольные лампы", link: "/pages/Electronics/Table-Lamps/product.html" },
			led: { name: "Светодиодные ленты", link: "/pages/Electronics/Led-Strips/product.html" },
		},
	},
};

// --- Генерация каталога ---
function renderCatalog() {
	const modal = document.getElementById("catalog-modal");
	if (!modal) return; // если на странице нет модалки, просто выходим

	modal.innerHTML = `<div class="catalog-modal-content"><div class="catalog-columns"></div></div>`;
	const columnsContainer = modal.querySelector(".catalog-columns");

	Object.values(catalogData).forEach((section) => {
		const col = document.createElement("div");
		col.classList.add("catalog-column");
		col.innerHTML = `<h4>${section.title}</h4><ul></ul>`;
		const ul = col.querySelector("ul");

		Object.values(section.items).forEach((item) => {
			const li = document.createElement("li");
			li.innerHTML = `<a href="${item.link}">${item.name}</a>`;
			ul.appendChild(li);
		});

		columnsContainer.appendChild(col);
	});
}

// --- Выпадающее меню ---
function initCatalogDropdown() {
	const btn = document.querySelector(".catalog-btn");
	const modal = document.getElementById("catalog-modal");
	if (!btn || !modal) return;

	let isOpen = false;
	let timer;

	const open = () => {
		modal.classList.add("active");
		btn.classList.add("active");
		isOpen = true;
	};
	const close = () => {
		modal.classList.remove("active");
		btn.classList.remove("active");
		isOpen = false;
	};

	if (window.innerWidth > 992) {
		const enter = () => {
			clearTimeout(timer);
			open();
		};
		const leave = () => {
			timer = setTimeout(close, 200);
		};
		btn.addEventListener("mouseenter", enter);
		modal.addEventListener("mouseenter", enter);
		btn.addEventListener("mouseleave", leave);
		modal.addEventListener("mouseleave", leave);
	} else {
		btn.addEventListener("click", (e) => {
			e.preventDefault();
			isOpen ? close() : open();
		});
		document.addEventListener("click", (e) => {
			if (isOpen && !modal.contains(e.target) && !btn.contains(e.target)) close();
		});
	}
}

// --- Экспортируем единственную функцию ---
export function initCatalogDropdownModule() {
	renderCatalog();
	initCatalogDropdown();
}
