// js/modules/loadComponents.js — 100% РАБОЧАЯ ВЕРСИЯ ПОД ТВОЮ СТРУКТУРУ
export async function loadHeaderAndModals() {
	const placeholder = document.getElementById("header-placeholder");
	if (!placeholder) {
		console.error("header-placeholder не найден!");
		return;
	}

	try {
		const [headerHtml, catalogHtml, loginHtml, registerHtml] = await Promise.all([
			fetch("/components/header/header.html").then((r) => (r.ok ? r.text() : Promise.reject("header.html 404"))),
			fetch("/components/modal/catalog-modal.html").then((r) => (r.ok ? r.text() : Promise.reject("catalog-modal.html 404"))),
			fetch("/components/modal/login-modal.html").then((r) => (r.ok ? r.text() : Promise.reject("login-modal.html 404"))),
			fetch("/components/modal/register-modal.html").then((r) => (r.ok ? r.text() : Promise.reject("register-modal.html 404"))),
		]);

		// Вставляем хедер
		placeholder.outerHTML = headerHtml;

		// Удаляем возможные дубли модалок
		document.querySelectorAll("#catalog-modal, #login-modal, #register-modal").forEach((el) => el.remove());

		// Вставляем модалки
		document.body.insertAdjacentHTML("afterbegin", catalogHtml);
		document.body.insertAdjacentHTML("beforeend", loginHtml + registerHtml);

		console.log("Хедер и модалки загружены! Всё ок!");
	} catch (err) {
		console.error("Ошибка загрузки:", err);
		placeholder.innerHTML = `
            <div style="background:#ffebee;color:#c62828;padding:20px;border-radius:8px;font-weight:bold;">
                Ошибка загрузки хедера!<br>
                ${err}<br>
                Проверь пути в loadComponents.js
            </div>`;
	}
}

export async function loadFooter() {
	const placeholder = document.getElementById("footer-placeholder");
	if (!placeholder) {
		console.error("footer-placeholder не найден!");
		return;
	}

	try {
		const footerHtml = await fetch("/components/footer/footer.html").then((r) => (r.ok ? r.text() : Promise.reject("footer.html 404")));

		placeholder.outerHTML = footerHtml;

		console.log("Футер загружен!");
	} catch (err) {
		console.error("Ошибка загрузки футера:", err);
		placeholder.innerHTML = `
			<div style="background:#ffebee;color:#c62828;padding:20px;border-radius:8px;font-weight:bold;">
				Ошибка загрузки футера!<br>
				${err}<br>
				Проверь путь в loadComponents.js
			</div>`;
	}
}
