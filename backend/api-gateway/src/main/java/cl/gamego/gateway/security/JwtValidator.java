package cl.gamego.gateway.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;

/**
 * Valida los access tokens que emite cliente-service.
 * Usa la MISMA clave secreta (variable JWT_SECRET): si la firma no coincide, el token es falso o fue modificado.
 */
@Component
public class JwtValidator {
    private final SecretKey clave;

    public JwtValidator(@Value("${jwt.secret}") String secreto) {
        byte[] bytes = secreto.getBytes(StandardCharsets.UTF_8);
        if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos 32 caracteres");
        }
        this.clave = Keys.hmacShaKeyFor(bytes);
    }

    /**
     * Revisa firma, vencimiento y que sea un access token (un refresh token NO sirve para llamar a la API).
     * Devuelve los datos del usuario o lanza TokenInvalidoException.
     */
    public UsuarioToken validarAccessToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(clave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            String tipo = claims.get("tipo", String.class);
            String rol = claims.get("rol", String.class);
            if (!"access".equals(tipo) || rol == null) {
                throw new TokenInvalidoException();
            }
            return new UsuarioToken(
                    Long.valueOf(claims.getSubject()),
                    claims.get("email", String.class),
                    claims.get("nombre", String.class),
                    rol);
        } catch (JwtException | IllegalArgumentException e) {
            throw new TokenInvalidoException();
        }
    }
}
