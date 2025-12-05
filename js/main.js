// js/main.js — Чистая рабочая версия

import { loadHeaderAndModals, loadFooter } from "./modules/loadComponents.js";
import { initLiveSearch } from "./modules/search.js";
import { initCatalogDropdownModule } from "./modules/catalog.js";
import { updateAuthButton } from "./modules/auth.js";

// Глобальные функции для модалок
window.showAuthModal = (id) => {
	const modal = document.getElementById(id);
	if (modal) modal.style.display = "block";
};

window.closeAuthModal = (id) => {
	const modal = document.getElementById(id);
	if (modal) modal.style.display = "none";
};

// ОДИН обработчик DOMContentLoaded
document.addEventListener("DOMContentLoaded", async () => {
	try {
		await loadHeaderAndModals(); // Загружаем header
		await loadFooter(); // Загружаем footer

		// Инициализация после загрузки
		initLiveSearch();
		initCatalogDropdownModule();
		updateAuthButton();

		console.log("Главные модули успешно запущены!");
	} catch (err) {
		console.error("Ошибка main.js:", err);
	}
});
