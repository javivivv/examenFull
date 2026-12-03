package cl.gamego.despacho.security;

import cl.gamego.despacho.exception.AccesoDenegadoException;

/**
 * Reglas de propiedad: un CLIENTE solo puede actuar sobre sus propios pedidos.
 *
 * El API Gateway valida el token y envía quién es el usuario en dos headers internos:
 * X-Usuario-Id y X-Usuario-Rol (borra los que vengan desde el navegador, así no se pueden falsificar).
 *
 *  - rol ADMIN: puede actuar sobre cualquier pedido.
 *  - rol CLIENTE: solo sobre pedidos cuyo clienteId sea su propio id.
 *  - sin rol: llamada interna entre microservicios (no pasa por el gateway), se permite.
 */
public final class Permisos {
    public static final String HEADER_ID = "X-Usuario-Id";
    public static final String HEADER_ROL = "X-Usuario-Rol";

    private Permisos() {
    }

    public static void verificarPropietario(Long clienteIdDelPedido, Long usuarioId, String rol) {
        if (!"CLIENTE".equals(rol)) {
            return;
        }
        if (usuarioId == null || !usuarioId.equals(clienteIdDelPedido)) {
            throw new AccesoDenegadoException("No puedes operar sobre pedidos de otro cliente");
        }
    }
}
