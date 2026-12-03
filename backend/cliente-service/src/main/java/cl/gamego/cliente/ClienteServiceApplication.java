package cl.gamego.cliente;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.autoconfigure.security.servlet.UserDetailsServiceAutoConfiguration;

// Se excluye el usuario "user" con clave aleatoria que Spring Security crea por defecto:
// GameGo valida a sus usuarios contra la tabla clientes, no necesita ese usuario de ejemplo.
@SpringBootApplication(exclude = UserDetailsServiceAutoConfiguration.class)
public class ClienteServiceApplication {
    public static void main(String[] args) {
        SpringApplication.run(ClienteServiceApplication.class, args);
    }
}
