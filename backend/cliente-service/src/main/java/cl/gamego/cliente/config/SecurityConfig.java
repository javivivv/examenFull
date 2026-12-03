package cl.gamego.cliente.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.annotation.web.configurers.HeadersConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Configuración de Spring Security de cliente-service.
 *
 * Este servicio EMITE los tokens (login, registro, refresh). Quien los EXIGE es el API Gateway,
 * que es la única puerta de entrada desde el navegador: ahí se revisa el token y el rol de cada
 * petición (Paso 3). Por eso aquí no se bloquea ninguna ruta, pero sí se deja la API "stateless".
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain filtroDeSeguridad(HttpSecurity http) throws Exception {
        http
                // CSRF protege formularios con cookies de sesión; una API con tokens JWT no usa cookies
                .csrf(AbstractHttpConfigurer::disable)
                // Stateless: el servidor no guarda sesiones, cada petición se identifica con su token
                .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                // Sin formulario de login ni ventana de usuario/clave del navegador
                .formLogin(AbstractHttpConfigurer::disable)
                .httpBasic(AbstractHttpConfigurer::disable)
                // La consola H2 se muestra dentro de un frame
                .headers(h -> h.frameOptions(HeadersConfigurer.FrameOptionsConfig::sameOrigin))
                .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        return http.build();
    }
}
