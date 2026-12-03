import { MemoryRouter } from "react-router-dom";
import PanelCarrito from "../src/componentes/PanelCarrito.jsx";
import { clic, montar } from "./ayudantes.js";

// El panel usa <Link>, que necesita un Router: en las pruebas se usa MemoryRouter
function panel(props) {
    const base = { show: true, onHide() {}, items: [], total: 0, aviso: null, onSumar() {}, onRestar() {}, onQuitar() {}, onFinalizar() {}, onVaciar() {} };
    return <MemoryRouter><PanelCarrito {...base} {...props} /></MemoryRouter>;
}

// El panel lateral se dibuja fuera del contenedor (en document.body), por eso se busca ahí
describe("Componente PanelCarrito", function () {
    let vista;
    afterEach(() => vista.desmontar());

    it("vacío: muestra el aviso y deshabilita los botones", function () {
        vista = montar(panel({}));
        expect(document.querySelector("#carritoVacio")).not.toBeNull();
        expect(document.querySelector("#btnFinalizar").disabled).toBeTrue();
    });

    it("con productos: muestra cada ítem y el total, y avisa al finalizar", function () {
        const onFinalizar = jasmine.createSpy("onFinalizar");
        const producto = { id: "bioshock", nombre: "Bioshock", precio: 15000, imagen: "/imagenes/bioshock.jpg" };
        vista = montar(panel({ items: [{ producto, cantidad: 2 }], total: 30000, onFinalizar }));

        expect(document.querySelectorAll("#carritoItems li").length).toBe(1);
        expect(document.querySelector("#carritoTotal").textContent).toContain("30.000");
        clic(document.querySelector("#btnFinalizar"));
        expect(onFinalizar).toHaveBeenCalled();
    });

    it("muestra el aviso con un enlace cuando se le pasa", function () {
        vista = montar(panel({ aviso: { tipo: "warning", texto: "Inicia sesión. ", enlace: { texto: "Ir a iniciar sesión", ruta: "/login" } } }));
        const enlace = document.querySelector("#carritoAviso a");
        expect(enlace.textContent).toBe("Ir a iniciar sesión");
        expect(enlace.getAttribute("href")).toBe("/login");
    });
});
