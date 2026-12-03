import { MemoryRouter } from "react-router-dom";
import BarraNavegacion from "../src/componentes/BarraNavegacion.jsx";
import { montar } from "./ayudantes.js";

const barra = (props) => (
    <MemoryRouter>
        <BarraNavegacion unidades={0} onAbrirCarrito={() => {}} onCerrarSesion={() => {}} {...props} />
    </MemoryRouter>
);

// Lo que muestra la barra depende de la sesión y del rol (props)
describe("Componente BarraNavegacion", function () {
    let vista;
    afterEach(() => vista.desmontar());
    const textos = () => [...vista.contenedor.querySelectorAll(".nav-link")].map((a) => a.textContent);

    it("sin sesión: botón 'Iniciar sesión' y sin enlaces privados", function () {
        vista = montar(barra({ sesionIniciada: false }));
        expect(vista.contenedor.querySelector("#btn-login")).not.toBeNull();
        expect(textos()).not.toContain("Mis pedidos");
        expect(textos()).not.toContain("Administración");
    });

    it("CLIENTE: ve 'Mis pedidos' pero no 'Administración'", function () {
        vista = montar(barra({ sesionIniciada: true, esAdmin: false }));
        expect(textos()).toContain("Mis pedidos");
        expect(textos()).not.toContain("Administración");
    });

    it("ADMIN: ve el enlace al panel de administración", function () {
        vista = montar(barra({ sesionIniciada: true, esAdmin: true }));
        expect(vista.contenedor.querySelector("#enlaceAdmin").getAttribute("href")).toBe("/admin");
    });

    it("muestra la cantidad de productos del carrito", function () {
        vista = montar(barra({ sesionIniciada: false, unidades: 3 }));
        expect(vista.contenedor.querySelector("#carritoContador").textContent).toBe("3");
    });
});
