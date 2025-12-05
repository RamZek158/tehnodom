// js/pages/category.js
import { getCategoryFromPath, fetchProductsByCategory, renderProducts, renderSubcategories, showError } from "../modules/categoryPage.js";

document.addEventListener("DOMContentLoaded", async () => {
	const category = getCategoryFromPath();

	// Устанавливаем заголовок
	document.getElementById("category-title").textContent = category.displayName;

	// Рендерим боковое меню подкатегорий
	renderSubcategories(category.mainSlug, category.subSlug);

	// Загружаем и отображаем товары
	try {
		const products = await fetchProductsByCategory(category.apiPath);
		renderProducts(products);
	} catch (err) {
		console.error("Ошибка загрузки товаров:", err);
		showError("Не удалось загрузить товары. Попробуйте позже.");
	}
});
