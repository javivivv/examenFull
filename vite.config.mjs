import { defineConfig } from "vite";

// GameGo es una "SPA" (aplicación de una sola página): todo entra por index.html
// y React Router decide qué pantalla mostrar según la URL (/, /login, /admin, /mis-pedidos).
// Por eso ya no se declaran varias páginas HTML como antes (index.html + logIn.html).
export default defineConfig({});