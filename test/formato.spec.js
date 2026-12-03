import { colorEstadoPedido, formatearFechaHora, moneda } from "../src/utils/formato.js";
import { rutaImagen } from "../src/utils/imagenes.js";

describe("Utilidades de formato", function () {
    it("moneda muestra pesos chilenos sin decimales", function () {
        expect(moneda.format(12000)).toContain("12.000");
    });

    it("formatearFechaHora convierte la fecha del backend a dd-mm-aaaa hh:mm", function () {
        expect(formatearFechaHora("2026-12-02T23:40:12.123")).toBe("02-12-2026 23:40");
        expect(formatearFechaHora("2026-12-05")).toBe("05-12-2026");
    });

    it("cada estado de pedido tiene su color", function () {
        expect(colorEstadoPedido("ENTREGADO")).toBe("success");
        expect(colorEstadoPedido("CANCELADO")).toBe("danger");
        expect(colorEstadoPedido("CREADO")).toBe("secondary");
    });

    it("rutaImagen respeta las URL completas y arma la ruta de los archivos locales", function () {
        expect(rutaImagen("https://ejemplo.com/a.png")).toBe("https://ejemplo.com/a.png");
        expect(rutaImagen("imagenes/a.png")).toBe("/imagenes/a.png");
    });
});
