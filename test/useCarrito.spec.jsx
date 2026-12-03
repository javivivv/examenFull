import { useCarrito } from "../src/hooks/useCarrito.js";
import { clic, montar } from "./ayudantes.js";

// Para probar un hook se usa un componente mínimo que lo ocupa y muestra su estado
const PRODUCTOS = [
    { id: "bioshock", nombre: "Bioshock", precio: 15000, stock: 2 },
    { id: "rayman-3", nombre: "Rayman 3", precio: 9000, stock: 0 }
];

function CarritoDePrueba() {
    const carrito = useCarrito(PRODUCTOS);
    return (
        <div>
            <span id="unidades">{carrito.unidades}</span>
            <span id="total">{carrito.total}</span>
            <button id="agregarBioshock" onClick={() => carrito.agregar("bioshock")}>+</button>
            <button id="agregarRayman" onClick={() => carrito.agregar("rayman-3")}>+</button>
            <button id="vaciar" onClick={carrito.vaciar}>vaciar</button>
        </div>
    );
}

describe("Hook useCarrito (estado del carrito)", function () {
    let vista;
    const texto = (id) => vista.contenedor.querySelector(id).textContent;

    beforeEach(() => {
        localStorage.clear();
        vista = montar(<CarritoDePrueba />);
    });
    afterEach(() => {
        vista.desmontar();
        localStorage.clear();
    });

    it("parte vacío", function () {
        expect(texto("#unidades")).toBe("0");
        expect(texto("#total")).toBe("0");
    });

    it("al agregar suma unidades y calcula el total", function () {
        clic(vista.contenedor.querySelector("#agregarBioshock"));
        clic(vista.contenedor.querySelector("#agregarBioshock"));
        expect(texto("#unidades")).toBe("2");
        expect(texto("#total")).toBe("30000");
    });

    it("no permite agregar más unidades que el stock", function () {
        for (let i = 0; i < 5; i++) clic(vista.contenedor.querySelector("#agregarBioshock"));
        expect(texto("#unidades")).toBe("2"); // el stock de Bioshock es 2
        clic(vista.contenedor.querySelector("#agregarRayman"));
        expect(texto("#unidades")).toBe("2"); // Rayman está sin stock
    });

    it("guarda el carrito en localStorage y vaciar lo deja en cero", function () {
        clic(vista.contenedor.querySelector("#agregarBioshock"));
        expect(JSON.parse(localStorage.getItem("gamegoCarrito"))).toEqual({ bioshock: 1 });
        clic(vista.contenedor.querySelector("#vaciar"));
        expect(texto("#unidades")).toBe("0");
    });
});
