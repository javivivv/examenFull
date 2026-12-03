import {
    aDatosProducto, errorCodigo, errorImagen, errorPrecio, errorStock, errorTrailer,
    formularioValido, validarProducto
} from "../src/utils/validacionesProducto.js";

// Validaciones del formulario de productos del panel de administración
describe("Validaciones de producto", function () {
    it("código: obligatorio y solo minúsculas, números y guiones", function () {
        expect(errorCodigo("")).toBe("El código es obligatorio.");
        expect(errorCodigo("God Of War")).toContain("minúsculas");
        expect(errorCodigo("god-of-war")).toBe("");
        expect(errorCodigo("fifa-24")).toBe("");
    });

    it("precio: entero mayor a cero", function () {
        expect(errorPrecio("")).toBe("El precio es obligatorio.");
        expect(errorPrecio("0")).toBe("El precio debe ser mayor a cero.");
        expect(errorPrecio("12.5")).toBe("El precio debe ser un número entero.");
        expect(errorPrecio("19990")).toBe("");
    });

    it("stock: entero que puede ser cero pero no negativo", function () {
        expect(errorStock("0")).toBe("");
        expect(errorStock("-1")).toBe("El stock debe ser un número entero.");
    });

    it("imagen: archivo de la carpeta imagenes/ o URL web", function () {
        expect(errorImagen("imagenes/bioshock.jpg")).toBe("");
        expect(errorImagen("https://ejemplo.com/portada.png")).toBe("");
        expect(errorImagen("C:/fotos/juego.jpg")).toContain("imagenes/archivo.jpg");
    });

    it("tráiler: opcional, pero si viene debe ser una URL", function () {
        expect(errorTrailer("")).toBe("");
        expect(errorTrailer("youtube")).toContain("https://");
    });

    it("validarProducto detecta todos los campos vacíos y formularioValido lo resume", function () {
        const errores = validarProducto({ codigo: "", nombre: "", seccion: "x", imagen: "", trailer: "", precio: "", stock: "" });
        expect(formularioValido(errores)).toBeFalse();
        expect(Object.values(errores).filter((e) => e !== "").length).toBe(6); // todos menos el tráiler
    });

    it("aDatosProducto convierte el texto del formulario en el cuerpo que espera la API", function () {
        const datos = aDatosProducto({
            codigo: " zelda ", nombre: " Zelda ", seccion: "otros", imagen: "imagenes/z.png", trailer: "", precio: "25000", stock: "3"
        });
        expect(datos).toEqual({ codigo: "zelda", nombre: "Zelda", seccion: "otros", imagen: "imagenes/z.png", trailer: null, precio: 25000, stock: 3 });
    });
});
