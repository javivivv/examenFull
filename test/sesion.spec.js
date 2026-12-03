import { CLAVE_SESION, EVENTO_SESION, cerrarSesion, esAdmin, iniciarSesion, leerAccessToken, leerCliente, leerSesion } from "../src/utils/sesion.js";

const SESION_ADMIN = {
    cliente: { id: 2, nombre: "Admin", email: "admin@gmail.com", rol: "ADMIN" },
    accessToken: "token-acceso",
    refreshToken: "token-renovacion"
};

// La sesión se guarda en localStorage con los dos tokens
describe("Sesión del usuario", function () {
    afterEach(() => localStorage.clear());

    it("sin datos guardados no hay sesión", function () {
        expect(leerSesion()).toBeFalse();
        expect(leerCliente()).toBeNull();
    });

    it("iniciarSesion guarda el cliente y los tokens", function () {
        iniciarSesion(SESION_ADMIN);
        expect(leerSesion()).toBeTrue();
        expect(leerAccessToken()).toBe("token-acceso");
        expect(esAdmin()).toBeTrue();
    });

    it("una sesión sin tokens (formato antiguo) no se considera válida", function () {
        localStorage.setItem(CLAVE_SESION, JSON.stringify({ cliente: { id: 1 } }));
        expect(leerSesion()).toBeFalse();
    });

    it("cerrarSesion borra los datos y avisa a la página con un evento", function () {
        const escucha = jasmine.createSpy("escucha");
        window.addEventListener(EVENTO_SESION, escucha);
        iniciarSesion(SESION_ADMIN);
        cerrarSesion();
        window.removeEventListener(EVENTO_SESION, escucha);

        expect(leerSesion()).toBeFalse();
        expect(escucha).toHaveBeenCalledTimes(2); // uno al iniciar y otro al cerrar
    });
});
