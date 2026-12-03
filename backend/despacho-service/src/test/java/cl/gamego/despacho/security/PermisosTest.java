package cl.gamego.despacho.security;

import cl.gamego.despacho.exception.AccesoDenegadoException;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

/** Reglas de propiedad: un CLIENTE solo opera sobre sus propios pedidos; ADMIN sobre todos. */
class PermisosTest {

    @Test
    void cliente_puedeOperarSobreSuPropioPedido() {
        assertDoesNotThrow(() -> Permisos.verificarPropietario(5L, 5L, "CLIENTE"));
    }

    @Test
    void cliente_noPuedeOperarSobrePedidoDeOtro() {
        assertThrows(AccesoDenegadoException.class, () -> Permisos.verificarPropietario(5L, 9L, "CLIENTE"));
    }

    @Test
    void cliente_sinId_debeSerRechazado() {
        assertThrows(AccesoDenegadoException.class, () -> Permisos.verificarPropietario(5L, null, "CLIENTE"));
    }

    @Test
    void admin_puedeOperarSobreCualquierPedido() {
        assertDoesNotThrow(() -> Permisos.verificarPropietario(5L, 1L, "ADMIN"));
    }

    @Test
    void llamadaInterna_sinRol_sePermite() {
        assertDoesNotThrow(() -> Permisos.verificarPropietario(5L, null, null));
    }
}
