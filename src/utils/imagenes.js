// Las imágenes viven en public/imagenes/ y se publican tal cual en la raíz del sitio.
// BASE_URL permite que funcionen aunque el sitio no esté en la raíz del dominio.
// Si el producto trae una URL completa (https://...), por ejemplo cargada desde el panel
// de administración, se usa tal cual.
export function rutaImagen(archivo) {
    if (/^https?:\/\//i.test(archivo)) return archivo;
    return `${import.meta.env.BASE_URL}${archivo}`;
}