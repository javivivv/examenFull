package cl.gamego.cliente.config;

import cl.gamego.cliente.model.Cliente;
import cl.gamego.cliente.model.Rol;
import cl.gamego.cliente.repository.ClienteRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;

@Configuration
public class DataLoader {
    @Bean
    CommandLineRunner cargarDatos(ClienteRepository repository, PasswordEncoder encoder) {
        return args -> {
            // Cuentas de DEMOSTRACIÓN para probar los dos roles (no son credenciales reales).
            // Se revisa cada correo por separado: si una ya existe, no se duplica.
            crearSiNoExiste(repository, encoder, "Cliente Demo", "demo@gmail.com", "Demo1234", Rol.CLIENTE);
            crearSiNoExiste(repository, encoder, "Administrador Demo", "admin@gmail.com", "Admin1234", Rol.ADMIN);
        };
    }

    private void crearSiNoExiste(ClienteRepository repository, PasswordEncoder encoder,
                                 String nombre, String email, String clave, Rol rol) {
        if (repository.existsByEmailIgnoreCase(email)) {
            return;
        }
        repository.save(Cliente.builder()
                .nombre(nombre)
                .email(email)
                .passwordHash(encoder.encode(clave))
                .creadoEn(LocalDateTime.now())
                .rol(rol)
                .build());
    }
}
