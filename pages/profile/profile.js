// /pages/profile/profile.js
function logout() {
	localStorage.removeItem("user");
	alert("Вы вышли из аккаунта");
	window.location.href = "/";
}

document.addEventListener("DOMContentLoaded", () => {
	const user = JSON.parse(localStorage.getItem("user"));
	if (!user) {
		window.location.href = "/pages/auth/login.html";
		return;
	}

	document.getElementById("user-email").textContent = user.email;
	document.getElementById("user-role").textContent = user.role === "admin" ? "Администратор" : "Пользователь";
	document.getElementById("user-id").textContent = user.id;
});
