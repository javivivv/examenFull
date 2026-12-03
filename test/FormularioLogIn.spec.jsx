import FormularioLogIn from "../src/componentes/FormularioLogIn.jsx";
import { leerCliente } from "../src/utils/sesion.js";
import { clic, enviar, escribir, esperarQue, montar, respuestaJson } from "./ayudantes.js";

// Prueba el formulario como lo usaría una persona: escribir, enviar y leer los mensajes en pantalla
describe("Componente FormularioLogIn", function () {
    let vista;
    const $ = (selector) => vista.contenedor.querySelector(selector);

    beforeEach(() => {
        vista = montar(<FormularioLogIn />);
    });
    afterEach(() => {
        vista.desmontar();
        localStorage.clear();
    });

    it("al enviarlo vacío muestra los errores de cada campo", async function () {
        await enviar($("form"));
        expect($("#errorCorreo").textContent).toBe("El correo es obligatorio.");
        expect($("#errorContraseña").textContent).toBe("La contraseña es obligatoria.");
        expect($("#mensajeFinal").textContent).toContain("Revisa los campos");
    });

    it("el botón 'Regístrate' cambia al modo registro y aparece el campo nombre", function () {
        expect($("#nombre")).toBeNull();
        clic([...vista.contenedor.querySelectorAll("button")].find((b) => b.textContent.includes("Regístrate")));
        expect($("#nombre")).not.toBeNull();
        expect($("button[type=submit]").textContent).toBe("Crear cuenta");
    });

    it("con credenciales correctas guarda la sesión y da la bienvenida", async function () {
        spyOn(window, "fetch").and.callFake(() => respuestaJson(200, {
            accessToken: "a", refreshToken: "r",
            cliente: { id: 1, nombre: "Ana", email: "ana@gmail.com", rol: "CLIENTE" }
        }));
        escribir($("#correo"), "ana@gmail.com");
        escribir($("#contraseña"), "Clave1234");
        await enviar($("form"));

        await esperarQue(() => $("#mensajeFinal").textContent.includes("Bienvenido"));
        expect(leerCliente().nombre).toBe("Ana");
    });

    it("con credenciales incorrectas muestra el mensaje del servidor", async function () {
        spyOn(window, "fetch").and.callFake(() => respuestaJson(401, { mensajes: ["Correo o contraseña incorrectos"] }));
        escribir($("#correo"), "ana@gmail.com");
        escribir($("#contraseña"), "Incorrecta1");
        await enviar($("form"));

        await esperarQue(() => $("#mensajeFinal").textContent.includes("incorrectos"));
        expect(leerCliente()).toBeNull();
    });
});
