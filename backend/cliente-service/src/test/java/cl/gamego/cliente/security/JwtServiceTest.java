package cl.gamego.cliente.security;

import cl.gamego.cliente.exception.TokenInvalidoException;
import cl.gamego.cliente.model.Cliente;
import cl.gamego.cliente.model.Rol;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private static final String CLAVE = "clave-de-prueba-para-los-tests-de-gamego-123";

    private final JwtService jwtService = new JwtService(CLAVE, 15, 7);

    private Cliente cliente() {
        return Cliente.builder().id(5L).nombre("Ana").email("ana@gmail.com").rol(Rol.ADMIN).build();
    }

    @Test
    void refreshToken_valido_debeEntregarElIdDelCliente() {
        String refresh = jwtService.generarRefreshToken(cliente());
        assertEquals(5L, jwtService.validarRefreshToken(refresh));
    }

    @Test
    void accessToken_noDebeServirComoRefreshToken() {
        String access = jwtService.generarAccessToken(cliente());
        assertThrows(TokenInvalidoException.class, () -> jwtService.validarRefreshToken(access));
    }

    @Test
    void token_firmadoConOtraClave_debeRechazarse() {
        JwtService otro = new JwtService("otra-clave-distinta-de-al-menos-32-caracteres", 15, 7);
        String refreshAjeno = otro.generarRefreshToken(cliente());
        assertThrows(TokenInvalidoException.class, () -> jwtService.validarRefreshToken(refreshAjeno));
    }

    @Test
    void token_vencido_debeRechazarse() {
        // Duración de -1 día: el token se crea con fecha de vencimiento en el pasado
        JwtService expirado = new JwtService(CLAVE, 15, -1);
        String refresh = expirado.generarRefreshToken(cliente());
        assertThrows(TokenInvalidoException.class, () -> jwtService.validarRefreshToken(refresh));
    }

    @Test
    void token_modificado_debeRechazarse() {
        String refresh = jwtService.generarRefreshToken(cliente());
        // Se cambia un carácter de la firma (la última parte del token)
        int posicion = refresh.length() - 5;
        char nuevo = refresh.charAt(posicion) == 'A' ? 'B' : 'A';
        String alterado = refresh.substring(0, posicion) + nuevo + refresh.substring(posicion + 1);
        assertThrows(TokenInvalidoException.class, () -> jwtService.validarRefreshToken(alterado));
    }

    @Test
    void clave_demasiadoCorta_debeImpedirElArranque() {
        assertThrows(IllegalStateException.class, () -> new JwtService("corta", 15, 7));
    }
}
