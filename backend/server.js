require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = process.env.PORT || 3001;
const JWT_SECRET = process.env.JWT_SECRET || "super-secret-jwt-key-2025";

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// БД
const pool = new Pool({
	user: process.env.DB_USER || "postgres",
	host: process.env.DB_HOST || "localhost",
	database: process.env.DB_NAME || "technodom",
	password: process.env.DB_PASSWORD || "123",
	port: process.env.DB_PORT || 5050,
});

pool.connect((err) => {
	if (err) console.error("Ошибка подключения к БД:", err.stack);
	else console.log("Подключено к PostgreSQL");
});

// JWT проверка
const authenticateToken = (req, res, next) => {
	const token = req.headers.authorization?.split(" ")[1];
	if (!token) return res.status(401).json({ error: "Токен нужен" });
	jwt.verify(token, JWT_SECRET, (err, user) => {
		if (err) return res.status(403).json({ error: "Плохой токен" });
		req.user = user;
		next();
	});
};

// Регистрация
app.post("/api/register", async (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) return res.status(400).json({ error: "Нужны email и пароль" });
	try {
		const exists = await pool.query("SELECT id FROM users WHERE email=$1", [email]);
		if (exists.rows.length) return res.status(400).json({ error: "Пользователь существует" });
		const hash = await bcrypt.hash(password, 12);
		const user = await pool.query("INSERT INTO users (email, password, role) VALUES ($1,$2,'user') RETURNING id,email,role", [email, hash]);
		res.status(201).json({ message: "Зареган!", user: user.rows[0] });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: "Ошибка сервера" });
	}
});

// Логин
app.post("/api/login", async (req, res) => {
	const { email, password } = req.body;
	if (!email || !password) return res.status(400).json({ error: "Нужны email и пароль" });
	try {
		const usr = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
		if (!usr.rows.length) return res.status(400).json({ error: "Неправильный логин/пароль" });
		const user = usr.rows[0];
		const ok = await bcrypt.compare(password, user.password);
		if (!ok) return res.status(400).json({ error: "Неправильный логин/пароль" });
		const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, JWT_SECRET, { expiresIn: "7d" });
		res.json({ message: "Залогинился!", token, user: { id: user.id, email: user.email, role: user.role } });
	} catch (e) {
		console.error(e);
		res.status(500).json({ error: "Ошибка сервера" });
	}
});

// Профиль
app.get("/api/me", authenticateToken, async (req, res) => {
	const u = await pool.query("SELECT id,email,role FROM users WHERE id=$1", [req.user.id]);
	res.json(u.rows[0] || { error: "Нет пользователя" });
});

// Поиск
app.get("/api/search", async (req, res) => {
	const q = (req.query.q || "").trim();
	if (!q) return res.json([]);
	const r = await pool.query(`SELECT id,name,price,image FROM products WHERE LOWER(name) LIKE LOWER($1) LIMIT 10`, [`%${q}%`]);
	res.json(r.rows);
});

app.use("/api/products/category", async (req, res) => {
	try {
		let path = req.originalUrl.replace("/api/products/category/", "").split("?")[0];
		if (path.endsWith("/")) path = path.slice(0, -1);
		if (!path) return res.status(400).json({ error: "Категория не указана" });

		console.log("Ищем товары по пути:", path);

		const result = await pool.query(`SELECT id, name, price, image, description, category FROM products WHERE category LIKE $1 || '%' ORDER BY id`, [
			path,
		]);

		res.json(result.rows);
	} catch (err) {
		console.error(err);
		res.status(500).json({ error: "Ошибка сервера" });
	}
});

app.get("/api/test", (req, res) => res.json({ message: "Бэкенд жив!" }));

// Запуск
app.listen(PORT, () => {
	console.log(`\nСервер запущен → http://localhost:${PORT}`);
	console.log(`Холодильники: http://localhost:${PORT}/api/products/category/Kitchen/Refrigerators`);
	console.log(`Стиралки: http://localhost:${PORT}/api/products/category/Bathroom/Washing_Machines\n`);
});
