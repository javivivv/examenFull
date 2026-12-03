// Validaciones del formulario de productos del panel de administración.
// Repiten en el navegador las reglas del backend (ProductoRequest) para avisar al instante,
// pero el backend vuelve a validar todo: nunca se confía solo en el frontend.
// Cada función devuelve "" si el valor es válido o el mensaje de error.

export const SECCIONES = ["destacados", "otros"];

const URL_WEB = /^https?:\/\/\S+$/i;

export function errorCodigo(valor) {
    const v = String(valor ?? "").trim();
    if (!v) return "El código es obligatorio.";
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(v)) return "Usa solo minúsculas, números y guiones (ej: god-of-war).";
    if (v.length > 60) return "Máximo 60 caracteres.";
    return "";
}

export function errorNombreProducto(valor) {
    const v = String(valor ?? "").trim();
    if (!v) return "El nombre es obligatorio.";
    if (v.length < 2 || v.length > 80) return "Debe tener entre 2 y 80 caracteres.";
    return "";
}

export function errorSeccion(valor) {
    return SECCIONES.includes(valor) ? "" : "Elige una sección.";
}

export function errorImagen(valor) {
    const v = String(valor ?? "").trim();
    if (!v) return "La imagen es obligatoria.";
    if (URL_WEB.test(v)) return "";
    if (!/^imagenes\/[\w.-]+\.(jpe?g|png|webp|gif)$/i.test(v)) {
        return "Usa una imagen de la carpeta (imagenes/archivo.jpg) o una URL https://.";
    }
    return "";
}

export function errorTrailer(valor) {
    const v = String(valor ?? "").trim();
    if (!v) return ""; // opcional
    return URL_WEB.test(v) ? "" : "Debe ser una URL que empiece con https://";
}

// Número entero dentro de un mínimo. Recibe texto porque así llega desde un <input>.
function errorEntero(valor, minimo, nombre) {
    const v = String(valor ?? "").trim();
    if (!v) return `El ${nombre} es obligatorio.`;
    if (!/^\d+$/.test(v)) return `El ${nombre} debe ser un número entero.`;
    if (Number(v) < minimo) return minimo === 0 ? `El ${nombre} no puede ser negativo.` : `El ${nombre} debe ser mayor a cero.`;
    return "";
}

export const errorPrecio = (valor) => errorEntero(valor, 1, "precio");
export const errorStock = (valor) => errorEntero(valor, 0, "stock");

// Valida el formulario completo. Devuelve un objeto con un mensaje por campo ("" si está bien).
export function validarProducto(valores) {
    return {
        codigo: errorCodigo(valores.codigo),
        nombre: errorNombreProducto(valores.nombre),
        seccion: errorSeccion(valores.seccion),
        imagen: errorImagen(valores.imagen),
        trailer: errorTrailer(valores.trailer),
        precio: errorPrecio(valores.precio),
        stock: errorStock(valores.stock)
    };
}

export function formularioValido(errores) {
    return Object.values(errores).every((e) => e === "");
}

// Convierte los valores del formulario (texto) al cuerpo que espera la API (números sin espacios)
export function aDatosProducto(valores) {
    return {
        codigo: valores.codigo.trim(),
        nombre: valores.nombre.trim(),
        seccion: valores.seccion,
        imagen: valores.imagen.trim(),
        trailer: valores.trailer.trim() || null,
        precio: Number(valores.precio),
        stock: Number(valores.stock)
    };
}