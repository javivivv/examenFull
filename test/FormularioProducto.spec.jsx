import FormularioProducto from "../src/componentes/FormularioProducto.jsx";
import { elegir, enviar, escribir, esperarQue, montar } from "./ayudantes.js";

// El formulario está dentro de un modal, que se dibuja en document.body
const $ = (selector) => document.querySelector(selector);

describe("Componente FormularioProducto (panel de administración)", function () {
    let vista;
    afterEach(() => vista.desmontar());

    it("en modo nuevo valida los campos antes de llamar a onGuardar", async function () {
        const onGuardar = jasmine.createSpy("onGuardar");
        vista = montar(<FormularioProducto producto={null} onGuardar={onGuardar} onCancelar={() => {}} />);

        await enviar($("#formularioProducto"));

        expect($("#errorProdCodigo").textContent).toBe("El código es obligatorio.");
        expect($("#errorProdPrecio").textContent).toBe("El precio es obligatorio.");
        expect(onGuardar).not.toHaveBeenCalled();
    });

    it("al corregir un campo, su error desaparece", async function () {
        vista = montar(<FormularioProducto producto={null} onGuardar={() => Promise.resolve()} onCancelar={() => {}} />);
        await enviar($("#formularioProducto"));
        escribir($("#prodCodigo"), "zelda");
        expect($("#errorProdCodigo").textContent).toBe("");
    });

    it("con datos válidos entrega a onGuardar el cuerpo con números", async function () {
        const onGuardar = jasmine.createSpy("onGuardar").and.returnValue(Promise.resolve());
        vista = montar(<FormularioProducto producto={null} onGuardar={onGuardar} onCancelar={() => {}} />);

        escribir($("#prodCodigo"), "zelda");
        escribir($("#prodNombre"), "Zelda");
        escribir($("#prodPrecio"), "25000");
        escribir($("#prodStock"), "4");
        elegir($("#prodSeccion"), "otros");
        escribir($("#prodImagen"), "imagenes/rayman3.png");
        await enviar($("#formularioProducto"));

        expect(onGuardar).toHaveBeenCalledOnceWith({
            codigo: "zelda", nombre: "Zelda", seccion: "otros", imagen: "imagenes/rayman3.png", trailer: null, precio: 25000, stock: 4
        });
    });

    it("en modo edición parte con los datos del producto", function () {
        const producto = { id: 7, codigo: "bioshock", nombre: "Bioshock", seccion: "destacados", imagen: "imagenes/bioshock.jpg", trailer: "", precio: 15000, stock: 5 };
        vista = montar(<FormularioProducto producto={producto} onGuardar={() => Promise.resolve()} onCancelar={() => {}} />);
        expect($("#prodNombre").value).toBe("Bioshock");
        expect($("#prodPrecio").value).toBe("15000");
        expect(document.body.textContent).toContain("Editar: Bioshock");
    });

    it("si el servidor rechaza el guardado, muestra su mensaje y no cierra el formulario", async function () {
        const onGuardar = () => Promise.reject(new Error("Ya existe un producto con el código bioshock"));
        vista = montar(<FormularioProducto producto={null} onGuardar={onGuardar} onCancelar={() => {}} />);
        escribir($("#prodCodigo"), "bioshock");
        escribir($("#prodNombre"), "Otro");
        escribir($("#prodPrecio"), "1");
        escribir($("#prodStock"), "1");
        escribir($("#prodImagen"), "imagenes/bioshock.jpg");
        await enviar($("#formularioProducto"));

        await esperarQue(() => document.body.textContent.includes("Ya existe un producto"));
        expect($("#formularioProducto")).not.toBeNull();
    });
});
