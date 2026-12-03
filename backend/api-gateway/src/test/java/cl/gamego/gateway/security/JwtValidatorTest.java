package cl.gamego.gateway.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;

import static org.junit.jupiter.api.Assertions.*;

/** Comprueba que el gateway solo acepte access tokens válidos firmados con la clave correcta. */
class JwtValidatorTest {
    private static final String CLAVE = "clave-de-prueba-para-los-tests-de-gamego-123";

    private final JwtValidator validator = new JwtValidator(CLAVE);

    private String token(String clave, String tipo, String rol, Instant vence) {
        return Jwts.builder()
                .subject("7")
                .claim("tipo", tipo)
                .claim("rol", rol)
                .claim("email", "ana@gmail.com")
                .claim("nombre", "Ana")
                .issuedAt(Date.from(Instant.now().minus(1, ChronoUnit.HOURS)))
                .expiration(Date.from(vence))
                .signWith(Keys.hmacShaKeyFor(clave.getBytes(StandardCharsets.UTF_8)))
                .compact();
    }

    private Instant enUnaHora() {
        return Instant.now().plus(1, ChronoUnit.HOURS);
    }

    @Test
    void accessToken_valido_debeEntregarElUsuarioYSuRol() {
        UsuarioToken usuario = validator.validarAccessToken(token(CLAVE, "access", "ADMIN", enUnaHora()));
        assertEquals(7L, usuario.id());
        assertEquals("ADMIN", usuario.rol());
        assertEquals("ana@gmail.com", usuario.email());
    }

    @Test
    void refreshToken_noDebeServirParaLlamarALaApi() {
        String refresh = token(CLAVE, "refresh", "ADMIN", enUnaHora());
        assertThrows(TokenInvalidoException.class, () -> validator.validarAccessToken(refresh));
    }

    @Test
    void token_vencido_debeRechazarse() {
        String vencido = token(CLAVE, "access", "CLIENTE", Instant.now().minus(1, ChronoUnit.MINUTES));
        assertThrows(TokenInvalidoException.class, () -> validator.validarAccessToken(vencido));
    }

    @Test
    void token_firmadoConOtraClave_debeRechazarse() {
        String falso = token("otra-clave-distinta-de-al-menos-32-caracteres", "access", "ADMIN", enUnaHora());
        assertThrows(TokenInvalidoException.class, () -> validator.validarAccessToken(falso));
    }

    @Test
    void texto_queNoEsUnToken_debeRechazarse() {
        assertThrows(TokenInvalidoException.class, () -> validator.validarAccessToken("esto-no-es-un-jwt"));
    }
}
