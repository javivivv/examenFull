package cl.gamego.gateway.security;

import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.web.server.ServerWebExchange;
import org.springframework.web.server.WebFilter;
import org.springframework.web.server.WebFilterChain;
import reactor.core.publisher.Mono;

import java.util.List;

/**
 * Filtro que lee el header "Authorization: Bearer <token>" de cada petición.
 *
 * - Si el token es válido, registra al usuario y su rol (ROLE_CLIENTE o ROLE_ADMIN) en Spring Security.
 * - Si no hay token o es inválido, la petición sigue SIN usuario: después las reglas de SecurityConfig
 *   deciden (las rutas públicas pasan; las protegidas responden 401).
 *
 * No se declara como @Component a propósito: en WebFlux todo WebFilter que es bean se aplica a TODAS
 * las peticiones fuera de Spring Security. Se agrega solo dentro de la cadena de seguridad.
 */
public class JwtAuthFilter implements WebFilter {
    private static final String PREFIJO = "Bearer ";

    private final JwtValidator validator;

    public JwtAuthFilter(JwtValidator validator) {
        this.validator = validator;
    }

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, WebFilterChain chain) {
        String header = exchange.getRequest().getHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith(PREFIJO)) {
            return chain.filter(exchange);
        }

        UsuarioToken usuario;
        try {
            usuario = validator.validarAccessToken(header.substring(PREFIJO.length()).trim());
        } catch (TokenInvalidoException e) {
            return chain.filter(exchange);
        }

        Authentication autenticacion = new UsernamePasswordAuthenticationToken(
                usuario, null, List.of(new SimpleGrantedAuthority("ROLE_" + usuario.rol())));
        return chain.filter(exchange)
                .contextWrite(ReactiveSecurityContextHolder.withAuthentication(autenticacion));
    }
}
