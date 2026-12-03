import CampoFormulario from "../src/componentes/CampoFormulario.jsx";
import { escribir, montar } from "./ayudantes.js";

describe("Componente CampoFormulario", function () {
    let vista;
    afterEach(() => vista.desmontar());

    it("sin error no marca el campo en rojo", function () {
        vista = montar(<CampoFormulario id="correo" idError="errorCorreo" etiqueta="Correo" valor="" onChange={() => {}} error="" />);
        expect(vista.contenedor.querySelector("label").textContent).toBe("Correo");
        expect(vista.contenedor.querySelector("input").classList).not.toContain("is-invalid");
    });

    it("con error marca el campo y muestra el mensaje", function () {
        vista = montar(<CampoFormulario id="correo" idError="errorCorreo" etiqueta="Correo" valor="" onChange={() => {}} error="El correo es obligatorio." />);
        expect(vista.contenedor.querySelector("input").classList).toContain("is-invalid");
        expect(vista.contenedor.querySelector("#errorCorreo").textContent).toBe("El correo es obligatorio.");
    });

    it("al escribir entrega el texto nuevo con onChange", function () {
        const onChange = jasmine.createSpy("onChange");
        vista = montar(<CampoFormulario id="nombre" idError="errorNombre" etiqueta="Nombre" valor="" onChange={onChange} error="" />);
        escribir(vista.contenedor.querySelector("input"), "Javiera");
        expect(onChange).toHaveBeenCalledWith("Javiera");
    });

    it("con tipo textarea dibuja un área de texto", function () {
        vista = montar(<CampoFormulario id="coment" idError="errorComent" etiqueta="Comentario" tipo="textarea" filas={4} valor="" onChange={() => {}} error="" />);
        expect(vista.contenedor.querySelector("textarea").getAttribute("rows")).toBe("4");
    });
});
