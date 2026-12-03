// Cliente HTTP de GameGo. Toda la comunicación con el backend pasa por el API Gateway.
import { rutaImagen } from "../utils/imagenes.js";
import { cerrarSesion, iniciarSesion, leerAccessToken, leerRefreshToken } from "../utils/sesion.js";

// En desarrollo apunta al gateway local; en Render se define VITE_API_URL al compilar.
export const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8080").replace(/\/+$/, "");

// Versión de la API. Todas las rutas del backend cuelgan de /api/v1/...
// Si algún día existe una v2, basta con cambiar esta línea.
const PREFIJO_API = "/api/v1";

// Los servicios gratuitos de Render tardan hasta ~1 minuto en despertar tras estar inactivos.
const TIEMPO_MAXIMO_MS = 90000;

// Rutas de autenticación: si responden 401 es porque las credenciales están mal,
// no porque la sesión haya vencido, así que en ellas NO se intenta renovar.
const RUTAS_SIN_RENOVACION = ["/clientes/login", "/clientes/registro", "/clientes/refresh"];

export class ErrorApi extends Error {
    constructor(mensaje, estado = 0) {
        super(mensaje);
        this.name = "ErrorApi";
        this.estado = estado;
    }
}

// Hace UNA petición HTTP y devuelve { respuesta, datos }. No lanza error por códigos 4xx/5xx.
// Si hay sesión, agrega el header "Authorization: Bearer <accessToken>".
async function ejecutar(ruta, { metodo = "GET", cuerpo } = {}) {
    const headers = { Accept: "application/json" };
    if (cuerpo) headers["Content-Type"] = "application/json";
    const token = leerAccessToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const control = new AbortController();
    const temporizador = setTimeout(() => control.abort(), TIEMPO_MAXIMO_MS);

    let respuesta;
    try {
        respuesta = await fetch(`${API_URL}${PREFIJO_API}${ruta}`, {
            method: metodo,
            headers,
            body: cuerpo ? JSON.stringify(cuerpo) : undefined,
            signal: control.signal
        });
    } catch {
        throw new ErrorApi("No se pudo conectar con el servidor. Inténtalo de nuevo en unos segundos.");
    } finally {
        clearTimeout(temporizador);
    }

    let datos = null;
    try {
        datos = await respuesta.json();
    } catch {
        // respuesta sin cuerpo JSON (ej: 204 No Content)
    }
    return { respuesta, datos };
}

// ---------- Renovación de la sesión ----------

// Si varias peticiones reciben 401 al mismo tiempo, todas esperan la MISMA renovación
// en vez de pedir tokens nuevos cada una.
let renovacionEnCurso = null;

// Cambia el refresh token por tokens nuevos. Devuelve true si se pudo.
function renovarSesion() {
    if (!renovacionEnCurso) {
        renovacionEnCurso = (async () => {
            const refreshToken = leerRefreshToken();
            if (!refreshToken) return false;
            try {
                const { respuesta, datos } = await ejecutar("/clientes/refresh", {
                    metodo: "POST",
                    cuerpo: { refreshToken }
                });
                if (!respuesta.ok) return false;
                iniciarSesion(aSesion(datos));
                return true;
            } catch {
                return false;
            }
        })().finally(() => {
            renovacionEnCurso = null;
        });
    }
    return renovacionEnCurso;
}

// Petición completa: si el access token venció (401), renueva la sesión y reintenta UNA vez.
// Si no se puede renovar, cierra la sesión y avisa al usuario.
async function solicitar(ruta, opciones = {}) {
    let { respuesta, datos } = await ejecutar(ruta, opciones);

    if (respuesta.status === 401 && !RUTAS_SIN_RENOVACION.includes(ruta) && leerRefreshToken()) {
        const renovada = await renovarSesion();
        if (!renovada) {
            cerrarSesion();
            throw new ErrorApi("Tu sesión expiró. Inicia sesión nuevamente.", 401);
        }
        ({ respuesta, datos } = await ejecutar(ruta, opciones));
    }

    if (!respuesta.ok) {
        // Los servicios y el gateway responden { estado, error, mensajes: [...] }
        const detalle = Array.isArray(datos?.mensajes) && datos.mensajes.length > 0
            ? datos.mensajes.join(" ")
            : `El servidor respondió con error ${respuesta.status}.`;
        throw new ErrorApi(detalle, respuesta.status);
    }
    return datos;
}

// Spring HATEOAS entrega las listas como { _embedded: { productoList: [...] } }
function extraerLista(datos) {
    if (Array.isArray(datos)) return datos;
    const incrustado = datos?._embedded ? Object.values(datos._embedded)[0] : null;
    return Array.isArray(incrustado) ? incrustado : [];
}

// ---------- Productos ----------

// Convierte un producto de la API a la forma que usa la tienda.
// "id" es el código legible (clave del carrito) y "backendId" el id numérico del servidor.
function aProductoTienda(p) {
    return {
        id: p.codigo,
        backendId: p.id,
        nombre: p.nombre,
        precio: p.precio,
        imagen: rutaImagen(p.imagen),
        trailer: p.trailer,
        seccion: p.seccion,
        stock: p.stock
    };
}

export async function listarProductos() {
    const datos = await solicitar("/productos/");
    return extraerLista(datos).map(aProductoTienda);
}

// ---------- Clientes y sesión ----------

const aCliente = (c) => ({ id: c.id, nombre: c.nombre, email: c.email, rol: c.rol });

// Login, registro y refresh responden { accessToken, refreshToken, tipoToken, expiraEnSegundos, cliente }
function aSesion(datos) {
    return {
        cliente: aCliente(datos.cliente),
        accessToken: datos.accessToken,
        refreshToken: datos.refreshToken
    };
}

// Devuelven { cliente, accessToken, refreshToken }: quien llama la guarda con iniciarSesion()
export async function registrarCliente({ nombre, email, password }) {
    const datos = await solicitar("/clientes/registro", { metodo: "POST", cuerpo: { nombre, email, password } });
    return aSesion(datos);
}

export async function iniciarSesionApi({ email, password }) {
    const datos = await solicitar("/clientes/login", { metodo: "POST", cuerpo: { email, password } });
    return aSesion(datos);
}

export function enviarContacto({ nombre, email, comentario }) {
    return solicitar("/clientes/contacto", { metodo: "POST", cuerpo: { nombre, email, comentario } });
}

// ---------- Compra: pedido -> pago -> despacho ----------
// Estas rutas exigen sesión: el token viaja solo gracias a ejecutar().

export async function realizarCompra({ clienteId, items, direccion, comuna, metodo }) {
    const pedido = await solicitar("/pedidos/", {
        metodo: "POST",
        cuerpo: {
            clienteId,
            items: items.map(({ producto, cantidad }) => ({ productoId: producto.backendId, cantidad }))
        }
    });

    let pago;
    try {
        pago = await solicitar("/pagos/", { metodo: "POST", cuerpo: { pedidoId: pedido.id, metodo } });
    } catch (e) {
        throw new ErrorApi(`Se creó el pedido #${pedido.id}, pero el pago falló: ${e.message}`, e.estado);
    }

    let despacho;
    try {
        despacho = await solicitar("/despachos/", {
            metodo: "POST",
            cuerpo: { pedidoId: pedido.id, direccion, comuna }
        });
    } catch (e) {
        throw new ErrorApi(`El pedido #${pedido.id} fue pagado, pero no se pudo programar el despacho: ${e.message}`, e.estado);
    }

    return { pedido, pago, despacho };
}

// ---------- Pedidos del usuario ----------

// Pedidos del usuario que inició sesión (el backend toma su id desde el token)
export async function listarMisPedidos() {
    return extraerLista(await solicitar("/pedidos/mios"));
}

// ---------- Administración ----------
// Solo funcionan con un token de rol ADMIN: a cualquier otro usuario el gateway le responde 403.

// Producto tal como lo guarda el backend (sin transformar la imagen), para editarlo en el panel
function aProductoAdmin(p) {
    return {
        id: p.id,
        codigo: p.codigo,
        nombre: p.nombre,
        seccion: p.seccion,
        imagen: p.imagen,
        trailer: p.trailer ?? "",
        stock: p.stock,
        precio: p.precio
    };
}

export async function listarProductosAdmin() {
    return extraerLista(await solicitar("/productos/")).map(aProductoAdmin);
}

export async function crearProducto(datos) {
    return aProductoAdmin(await solicitar("/productos/", { metodo: "POST", cuerpo: datos }));
}

export async function actualizarProducto(id, datos) {
    return aProductoAdmin(await solicitar(`/productos/${id}`, { metodo: "PUT", cuerpo: datos }));
}

export async function eliminarProducto(id) {
    await solicitar(`/productos/${id}`, { metodo: "DELETE" });
}

export async function listarPedidos() {
    return extraerLista(await solicitar("/pedidos/"));
}

export function cambiarEstadoPedido(id, estado) {
    return solicitar(`/pedidos/${id}/estado`, { metodo: "PATCH", cuerpo: { estado } });
}

export async function listarClientes() {
    return extraerLista(await solicitar("/clientes/"));
}

export async function eliminarCliente(id) {
    await solicitar(`/clientes/${id}`, { metodo: "DELETE" });
}

// ---------- Despertar servicios ----------

// En Render Free cada microservicio se duerme por separado. Estas consultas baratas los despiertan
// en segundo plano para que la compra no sea lenta. Sus respuestas (401/404) se ignoran.
// Ahora el gateway bloquea las rutas protegidas ANTES de llegar al servicio, por eso solo se usan
// rutas que sí llegan: el refresh (público) despierta cliente-service y "mis pedidos" (con sesión)
// despierta pedido-service. Pago y despacho despiertan durante la compra.
export function despertarServicios() {
    const ignorar = () => {};
    ejecutar("/clientes/refresh", { metodo: "POST", cuerpo: { refreshToken: "despertar" } }).catch(ignorar);
    if (leerAccessToken()) {
        ejecutar("/pedidos/mios").catch(ignorar);
    }
}