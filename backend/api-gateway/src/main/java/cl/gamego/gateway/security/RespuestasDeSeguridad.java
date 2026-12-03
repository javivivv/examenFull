package cl.gamego.gateway.security;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.server.ServerAuthenticationEntryPoint;
import org.springframework.security.web.server.authorization.ServerAccessDeniedHandler;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * Respuestas JSON del gateway cuando Spring Security rechaza una petición.
 * Usan el mismo formato que los errores de los microservicios ({fecha, estado, error, mensajes, ruta}),
 * así el frontend los muestra igual que cualquier otro error.
 *
 *  401 No autorizado: no hay token, es inválido o expiró  -> el frontend intenta renovar la sesión.
 *  403 Prohibido: el token es válido, pero el rol no tiene permiso (ej: un CLIENTE borrando productos).
 */
@Component
public class RespuestasDeSeguridad implements ServerAuthenticationEntryPoint, ServerAccessDeniedHandler {
    private final ObjectMapper objectMapper;

    public RespuestasDeSeguridad(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public Mono<Void> commence(ServerWebExchange exchange, AuthenticationException ex) {
        return escribir(exchange, HttpStatus.UNAUTHORIZED, "No autorizado",
                "Debes iniciar sesión (token ausente, inválido o expirado).");
    }

    @Override
    public Mono<Void> handle(ServerWebExchange exchange, AccessDeniedException ex) {
        return escribir(exchange, HttpStatus.FORBIDDEN, "Prohibido",
                "Tu usuario no tiene permiso para realizar esta acción.");
    }

    private Mono<Void> escribir(ServerWebExchange exchange, HttpStatus estado, String error, String mensaje) {
        Map<String, Object> cuerpo = new LinkedHashMap<>();
        cuerpo.put("fecha", LocalDateTime.now().toString());
        cuerpo.put("estado", estado.value());
        cuerpo.put("error", error);
        cuerpo.put("mensajes", List.of(mensaje));
        cuerpo.put("ruta", exchange.getRequest().getURI().getPath());

        byte[] bytes;
        try {
            bytes = objectMapper.writeValueAsBytes(cuerpo);
        } catch (JsonProcessingException e) {
            bytes = new byte[0];
        }

        ServerHttpResponse respuesta = exchange.getResponse();
        respuesta.setStatusCode(estado);
        respuesta.getHeaders().setContentType(MediaType.APPLICATION_JSON);
        DataBuffer buffer = respuesta.bufferFactory().wrap(bytes);
        return respuesta.writeWith(Mono.just(buffer));
    }
}
