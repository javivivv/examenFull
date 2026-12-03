import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./css/estilos.css";
import Rutas from "./Rutas.jsx";

// Punto de entrada único de la aplicación.
// BrowserRouter lee la URL del navegador y permite cambiar de pantalla sin recargar la página.
createRoot(document.getElementById("root")).render(
    <StrictMode>
        <BrowserRouter>
            <Rutas />
        </BrowserRouter>
    </StrictMode>
);