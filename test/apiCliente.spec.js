import { iniciarSesionApi, listarProductos, realizarCompra } from "../src/api/cliente.js";
import { iniciarSesion, leerAccessToken, leerSesion } from "../src/utils/sesion.js";
import { respuestaJson } from "./ayudantes.js";

const sesion = (n) => ({
    accessToken: `access${n}`,
    refreshToken: `refresh${n}`,
    cliente: { id: 1, nombre: "Ana", email: "ana@gmail.com", rol: "CLIENTE" }
});

const compra = { clienteId: 1, items: [{ producto: { backendId: 5 }, cantidad: 1 }], direccion: "Calle 1", comuna: "Santiago", metodo: "DEBITO" };

// Se reemplaza fetch por una función espía: no se llama a ningún servidor real
describe("Cliente HTTP con tokens JWT", function () {
    afterEach(() => localStorage.clear());

    it("sin sesión no envía el header Authorization", async function () {
        spyOn(window, "fetch").and.callFake((url, opciones) => {
            expect(opciones.headers.Authorization).toBeUndefined();
            return respuestaJson(200, { _embedded: { productoList: [{ id: 1, codigo: "bioshock", nombre: "Bioshock", imagen: "imagenes/b.jpg", precio: 1 }] } });
        });
        const productos = await listarProductos();
        expect(productos[0].id).toBe("bioshock");
        expect(window.fetch.calls.mostRecent().args[0]).toBe("http://localhost:8080/api/v1/productos/");
    });

    it("con sesión envía el token y, si venció (401), lo renueva una sola vez y reintenta", async function () {
        iniciarSesion(sesion(1));
        spyOn(window, "fetch").and.callFake((url, opciones) => {
            if (url.endsWith("/clientes/refresh")) return respuestaJson(200, sesion(2));
            if (opciones.headers.Authorization === "Bearer access1") return respuestaJson(401, { mensajes: ["vencido"] });
            if (url.endsWith("/pedidos/")) return respuestaJson(201, { id: 9, total: 1000 });
            if (url.endsWith("/pagos/")) return respuestaJson(201, { id: 3 });
            return respuestaJson(201, { id: 4, fechaProgramada: "2026-12-05" });
        });

        const resultado = await realizarCompra(compra);

        expect(resultado.pedido.id).toBe(9);
        expect(leerAccessToken()).toBe("access2");
        const renovaciones = window.fetch.calls.allArgs().filter(([url]) => url.endsWith("/clientes/refresh"));
        expect(renovaciones.length).toBe(1);
    });

    it("si la renovación falla, cierra la sesión y avisa que expiró", async function () {
        iniciarSesion(sesion(1));
        spyOn(window, "fetch").and.callFake(() => respuestaJson(401, { mensajes: ["no autorizado"] }));

        await expectAsync(realizarCompra(compra)).toBeRejectedWith(jasmine.objectContaining({
            estado: 401,
            message: "Tu sesión expiró. Inicia sesión nuevamente."
        }));
        expect(leerSesion()).toBeFalse();
    });

    it("una contraseña incorrecta muestra el mensaje del servidor y NO intenta renovar", async function () {
        spyOn(window, "fetch").and.callFake(() => respuestaJson(401, { mensajes: ["Correo o contraseña incorrectos"] }));

        await expectAsync(iniciarSesionApi({ email: "ana@gmail.com", password: "mala" }))
            .toBeRejectedWith(jasmine.objectContaining({ message: "Correo o contraseña incorrectos" }));
        expect(window.fetch).toHaveBeenCalledTimes(1);
    });
});
