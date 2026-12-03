import TarjetaProducto from "../src/componentes/TarjetaProducto.jsx";
import { clic, montar } from "./ayudantes.js";

// Renderizado con props y evento de clic
describe("Componente TarjetaProducto", function () {
    let vista;
    let onAgregar;

    beforeEach(() => {
        onAgregar = jasmine.createSpy("onAgregar");
        vista = montar(
            <TarjetaProducto id="bioshock" nombre="Bioshock" precio={15000}
                imagen="/imagenes/bioshock.jpg" trailer="https://youtu.be/x" onAgregar={onAgregar} />
        );
    });
    afterEach(() => vista.desmontar());

    it("muestra el nombre, el precio y la imagen recibidos por props", function () {
        const { contenedor } = vista;
        expect(contenedor.querySelector("h3").textContent).toBe("Bioshock");
        expect(contenedor.querySelector(".precio").textContent).toContain("15.000");
        expect(contenedor.querySelector("img").getAttribute("alt")).toBe("Bioshock");
        expect(contenedor.querySelector("a.linkTrailer").getAttribute("href")).toBe("https://youtu.be/x");
    });

    it("al presionar 'Agregar al carrito' avisa al padre con el id del producto", function () {
        clic(vista.contenedor.querySelector("button"));
        expect(onAgregar).toHaveBeenCalledOnceWith("bioshock");
    });
});
