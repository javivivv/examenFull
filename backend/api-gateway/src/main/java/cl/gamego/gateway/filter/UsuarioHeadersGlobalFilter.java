package cl.gamego.gateway.filter;

import cl.gamego.gateway.security.CabecerasUsuario;
import cl.gamego.gateway.security.UsuarioToken;
import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.security.core.context.ReactiveSecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.util.Optional;

/**
 * Antes de reenviar una petición a un microservicio:
 *  1) borra los headers X-Usuario-Id / X-Usuario-Rol que vengan del navegador (nadie puede falsificarlos), y
 *  2) si el token era válido, los vuelve a poner con los datos REALES del token.
 *
 * Así, por ejemplo, pedido-service sabe qué cliente está comprando y puede impedir que un cliente
 * cree pedidos a nombre de otro.
 */
@Component
public class UsuarioHeadersGlobalFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        return ReactiveSecurityContextHolder.getContext()
                .flatMap(contexto -> Mono.justOrEmpty(contexto.getAuthentication()))
                .filter(autenticacion -> autenticacion.getPrincipal() instanceof UsuarioToken)
                .map(autenticacion -> Optional.of((UsuarioToken) autenticacion.getPrincipal()))
                .defaultIfEmpty(Optional.empty())
                .flatMap(usuario -> chain.filter(conCabeceras(exchange, usuario)));
    }

    private ServerWebExchange conCabeceras(ServerWebExchange exchange, Optional<UsuarioToken> usuario) {
        ServerHttpRequest peticion = exchange.getRequest().mutate()
                .headers(headers -> {
                    headers.remove(CabecerasUsuario.ID);
                    headers.remove(CabecerasUsuario.ROL);
                    usuario.ifPresent(u -> {
                        headers.set(CabecerasUsuario.ID, String.valueOf(u.id()));
                        headers.set(CabecerasUsuario.ROL, u.rol());
                    });
                })
                .build();
        return exchange.mutate().request(peticion).build();
    }

    @Override
    public int getOrder() {
        return 0;
    }
}
