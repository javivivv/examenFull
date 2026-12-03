package cl.gamego.gateway.security;

/**
 * Headers internos con los que el gateway le dice a cada microservicio QUIÉN hace la petición.
 * El gateway siempre borra los que vengan desde afuera, así nadie puede hacerse pasar por otro usuario.
 */
public final class CabecerasUsuario {
    public static final String ID = "X-Usuario-Id";
    public static final String ROL = "X-Usuario-Rol";

    private CabecerasUsuario() {
    }
}
