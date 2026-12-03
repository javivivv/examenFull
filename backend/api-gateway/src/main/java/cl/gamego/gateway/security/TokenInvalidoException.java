package cl.gamego.gateway.security;

public class TokenInvalidoException extends RuntimeException {
    public TokenInvalidoException() {
        super("Token inválido o expirado");
    }
}
