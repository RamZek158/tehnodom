// js/modules/auth.js
const API_BASE = "http://localhost:3001";

function showStatus(modalId, msg, error = true) {
	const el = document.querySelector(`#${modalId} [id$="-status"]`);
	if (el) {
		el.textContent = msg;
		el.style.color = error ? "#e74c3c" : "#2ecc71";
	}
}

export function updateAuthButton() {
	const link = document.getElementById("auth-button");
	const span = link?.querySelector("span");
	if (!link || !span) return;

	const user = JSON.parse(localStorage.getItem("user") || "null");

	if (user?.email) {
		span.textContent = user.email.split("@")[0];
		link.href = "/pages/profile/profile.html";
		link.onclick = null;

		if (!document.getElementById("logout-btn")) {
			const logout = document.createElement("a");
			logout.href = "#";
			logout.textContent = "Выйти";
			logout.id = "logout-btn";
			logout.style.cssText = "margin-left:15px;color:#e74c3c;";
			logout.onclick = (e) => {
				e.preventDefault();
				handleLogout();
			};
			link.parentNode.appendChild(logout);
		}
	} else {
		span.textContent = "Войти";
		link.href = "#";
		link.onclick = (e) => {
			e.preventDefault();
			showAuthModal("login-modal");
		};
		document.getElementById("logout-btn")?.remove();
	}
}

export async function handleLogin() {
	const email = document.getElementById("login-email")?.value.trim();
	const pass = document.getElementById("login-password")?.value;
	if (!email || !pass) return showStatus("login-modal", "Заполните все поля!");

	try {
		const res = await fetch(`${API_BASE}/api/login`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password: pass }),
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.error || "Ошибка входа");

		localStorage.setItem("token", data.token);
		localStorage.setItem("user", JSON.stringify(data.user));
		showStatus("login-modal", "Успешно!", false);
		updateAuthButton();
		setTimeout(() => {
			closeAuthModal("login-modal");
			location.reload();
		}, 800);
	} catch (err) {
		showStatus("login-modal", err.message);
	}
}

export async function handleRegister() {
	const email = document.getElementById("register-email")?.value.trim();
	const pass = document.getElementById("register-password")?.value;
	const confirm = document.getElementById("register-confirm-password")?.value;

	if (!email || !pass || !confirm) return showStatus("register-modal", "Заполните все поля!");
	if (pass !== confirm) return showStatus("register-modal", "Пароли не совпадают!");
	if (pass.length < 6) return showStatus("register-modal", "Минимум 6 символов");

	try {
		const res = await fetch(`${API_BASE}/api/register`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ email, password: pass }),
		});
		const data = await res.json();
		if (!res.ok) throw new Error(data.error || "Ошибка");

		showStatus("register-modal", "Готово! Входим...", false);
		setTimeout(() => {
			document.getElementById("login-email").value = email;
			document.getElementById("login-password").value = pass;
			handleLogin();
		}, 800);
	} catch (err) {
		showStatus("register-modal", err.message);
	}
}

export function handleLogout() {
	localStorage.removeItem("token");
	localStorage.removeItem("user");
	updateAuthButton();
	location.reload();
}

window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.handleLogout = handleLogout;
