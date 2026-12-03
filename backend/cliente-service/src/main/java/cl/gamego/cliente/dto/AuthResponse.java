package cl.gamego.cliente.dto;

import cl.gamego.cliente.model.Cliente;

/**
 * Respuesta de login, registro y refresh.
 * tipoToken siempre es "Bearer": así se debe enviar el token en el header Authorization.
 */
public record AuthResponse(
        String accessToken,
        String refreshToken,
        String tipoToken,
        long expiraEnSegundos,
        Cliente cliente
) {}
