package cl.gamego.gateway.security;

/** Datos del usuario que vienen dentro de un access token válido. */
public record UsuarioToken(Long id, String email, String nombre, String rol) {}
