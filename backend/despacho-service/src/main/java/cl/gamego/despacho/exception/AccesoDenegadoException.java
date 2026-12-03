package cl.gamego.despacho.exception;

/** El usuario inició sesión, pero intenta actuar sobre algo que no le pertenece (HTTP 403). */
public class AccesoDenegadoException extends RuntimeException {
    public AccesoDenegadoException(String mensaje) {
        super(mensaje);
    }
}
