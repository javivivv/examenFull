package cl.gamego.cliente.exception;

public class TokenInvalidoException extends RuntimeException {
    public TokenInvalidoException() {
        super("La sesión expiró o el token no es válido. Inicia sesión nuevamente.");
    }
}
