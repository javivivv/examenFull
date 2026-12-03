package cl.gamego.cliente.security;

import cl.gamego.cliente.exception.TokenInvalidoException;
import cl.gamego.cliente.model.Cliente;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtBuilder;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Date;

/**
 * Crea y valida los tokens JWT de GameGo.
 *
 * Se entregan dos tokens al iniciar sesión:
 *  - access token  (corto, 15 min): se envía en cada petición. Lleva id, correo, nombre y rol.
 *  - refresh token (largo, 7 días): solo sirve para pedir un access token nuevo cuando el otro vence.
 *
 * Ambos se firman con una clave secreta (HMAC-SHA; JJWT elige HS256/384/512 según el largo de la clave).
 * El API Gateway usa esa misma clave
 * para comprobar que un token lo emitió GameGo y que nadie lo modificó.
 */
@Service
public class JwtService {
    public static final String TIPO_ACCESS = "access";
    public static final String TIPO_REFRESH = "refresh";

    private final SecretKey clave;
    private final Duration duracionAccess;
    private final Duration duracionRefresh;

    public JwtService(@Value("${jwt.secret}") String secreto,
                      @Value("${jwt.access-minutos:15}") long minutosAccess,
                      @Value("${jwt.refresh-dias:7}") long diasRefresh) {
        byte[] bytes = secreto.getBytes(StandardCharsets.UTF_8);
        // HMAC-SHA exige una clave de al menos 256 bits (32 bytes); si es más corta se detiene el arranque
        if (bytes.length < 32) {
            throw new IllegalStateException("JWT_SECRET debe tener al menos 32 caracteres");
        }
        this.clave = Keys.hmacShaKeyFor(bytes);
        this.duracionAccess = Duration.ofMinutes(minutosAccess);
        this.duracionRefresh = Duration.ofDays(diasRefresh);
    }

    public String generarAccessToken(Cliente cliente) {
        return construir(cliente, TIPO_ACCESS, duracionAccess)
                .claim("email", cliente.getEmail())
                .claim("nombre", cliente.getNombre())
                .claim("rol", cliente.getRol().name())
                .compact();
    }

    public String generarRefreshToken(Cliente cliente) {
        // El refresh token no lleva el rol: al renovar se lee de nuevo desde la base de datos,
        // así un cambio de rol se aplica en la siguiente renovación.
        return construir(cliente, TIPO_REFRESH, duracionRefresh).compact();
    }

    /** Segundos que dura un access token (el frontend lo usa como referencia). */
    public long segundosAccess() {
        return duracionAccess.toSeconds();
    }

    /**
     * Comprueba firma, vencimiento y que sea un refresh token.
     * Devuelve el id del cliente o lanza TokenInvalidoException (HTTP 401).
     */
    public Long validarRefreshToken(String token) {
        try {
            Claims claims = Jwts.parser()
                    .verifyWith(clave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload();
            if (!TIPO_REFRESH.equals(claims.get("tipo", String.class))) {
                throw new TokenInvalidoException();
            }
            return Long.valueOf(claims.getSubject());
        } catch (JwtException | IllegalArgumentException e) {
            // Firma inválida, token vencido, mal formado o subject que no es número
            throw new TokenInvalidoException();
        }
    }

    private JwtBuilder construir(Cliente cliente, String tipo, Duration duracion) {
        Instant ahora = Instant.now();
        return Jwts.builder()
                .subject(String.valueOf(cliente.getId()))
                .claim("tipo", tipo)
                .issuedAt(Date.from(ahora))
                .expiration(Date.from(ahora.plus(duracion)))
                .signWith(clave);
    }
}
