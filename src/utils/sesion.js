// Sesión del usuario en el navegador (localStorage).
//
// Se guarda un solo objeto: { cliente, accessToken, refreshToken }
//   cliente:      { id, nombre, email, rol }  -> para mostrar el nombre y decidir qué ver según el rol
//   accessToken:  JWT corto (15 min) que se envía en cada petición al API Gateway
//   refreshToken: JWT largo (7 días) que sirve para pedir un access token nuevo cuando el otro vence
//
// La seguridad REAL está en el backend: el gateway valida la firma del token en cada petición.
// Lo que se guarda aquí solo sirve para que la página sepa quién inició sesión.
export const CLAVE_SESION = "gamegoSesion";

// Nombre del evento que avisa a la página que la sesión cambió en ESTA pestaña.
// (El evento "storage" del navegador solo avisa de cambios hechos en OTRAS pestañas.)
export const EVENTO_SESION = "gamego:sesion";

// Antes de usar tokens, la sesión se guardaba con esta clave y sin tokens: ya no sirve.
const CLAVE_ANTIGUA = "gamegoCliente";

function avisarCambio() {
    window.dispatchEvent(new Event(EVENTO_SESION));
}

function leerGuardado() {
    try {
        localStorage.removeItem(CLAVE_ANTIGUA);
        const sesion = JSON.parse(localStorage.getItem(CLAVE_SESION) || "null");
        // Solo es válida si tiene el cliente y los dos tokens
        if (sesion?.cliente?.id != null && sesion.accessToken && sesion.refreshToken) {
            return sesion;
        }
        return null;
    } catch {
        return null;
    }
}

export function leerCliente() {
    return leerGuardado()?.cliente ?? null;
}

export function leerSesion() {
    return leerCliente() !== null;
}

export function leerAccessToken() {
    return leerGuardado()?.accessToken ?? null;
}

export function leerRefreshToken() {
    return leerGuardado()?.refreshToken ?? null;
}

export function esAdmin() {
    return leerCliente()?.rol === "ADMIN";
}

// Guarda la sesión completa. Se usa al iniciar sesión, al registrarse y al renovar los tokens.
export function iniciarSesion({ cliente, accessToken, refreshToken }) {
    localStorage.setItem(CLAVE_SESION, JSON.stringify({ cliente, accessToken, refreshToken }));
    avisarCambio();
}

export function cerrarSesion() {
    localStorage.removeItem(CLAVE_SESION);
    avisarCambio();
}