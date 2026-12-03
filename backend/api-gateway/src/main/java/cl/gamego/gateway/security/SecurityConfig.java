package cl.gamego.gateway.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.reactive.EnableWebFluxSecurity;
import org.springframework.security.config.web.server.SecurityWebFiltersOrder;
import org.springframework.security.config.web.server.ServerHttpSecurity;
import org.springframework.security.web.server.SecurityWebFilterChain;
import org.springframework.security.web.server.context.NoOpServerSecurityContextRepository;

/**
 * Reglas de seguridad de GameGo. El API Gateway es la única puerta de entrada,
 * así que aquí se decide quién puede usar cada endpoint.
 *
 *  PÚBLICO          ver productos, login, registro, renovar sesión, formulario de contacto, Swagger
 *  CLIENTE o ADMIN  comprar (crear pedido, pago y despacho) y ver "mis pedidos"
 *  SOLO ADMIN       todo lo demás: crear/editar/borrar productos, listar clientes y pedidos,
 *                   cambiar estados, eliminar registros, descontar stock a mano, etc.
 *
 * Las reglas se revisan en orden y gana la primera que coincide.
 */
@Configuration
@EnableWebFluxSecurity
public class SecurityConfig {

    private static final String[] SWAGGER = {
            "/swagger-ui.html", "/swagger-ui/**", "/v3/api-docs/**", "/webjars/**", "/docs/**"
    };

    @Bean
    public SecurityWebFilterChain cadenaDeSeguridad(ServerHttpSecurity http,
                                                    JwtValidator validator,
                                                    RespuestasDeSeguridad respuestas) {
        return http
                // API con tokens: sin cookies de sesión, sin CSRF, sin formulario de login
                .csrf(ServerHttpSecurity.CsrfSpec::disable)
                .httpBasic(ServerHttpSecurity.HttpBasicSpec::disable)
                .formLogin(ServerHttpSecurity.FormLoginSpec::disable)
                .logout(ServerHttpSecurity.LogoutSpec::disable)
                // Stateless: no se guarda la sesión en el servidor, cada petición trae su token
                .securityContextRepository(NoOpServerSecurityContextRepository.getInstance())
                // CORS dentro de Spring Security: así también las respuestas 401/403 llevan los headers CORS
                .cors(Customizer.withDefaults())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint(respuestas)   // 401
                        .accessDeniedHandler(respuestas))       // 403
                .addFilterAt(new JwtAuthFilter(validator), SecurityWebFiltersOrder.AUTHENTICATION)
                .authorizeExchange(reglas -> reglas
                        // Preflight CORS del navegador
                        .pathMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .pathMatchers("/actuator/health", "/actuator/health/**", "/actuator/info").permitAll()
                        .pathMatchers(SWAGGER).permitAll()

                        // ---- Público ----
                        .pathMatchers(HttpMethod.GET,
                                "/api/v1/productos", "/api/v1/productos/", "/api/v1/productos/*").permitAll()
                        .pathMatchers(HttpMethod.POST,
                                "/api/v1/clientes/login", "/api/v1/clientes/registro",
                                "/api/v1/clientes/refresh", "/api/v1/clientes/contacto").permitAll()

                        // ---- Cliente o administrador (comprar) ----
                        .pathMatchers(HttpMethod.GET, "/api/v1/pedidos/mios").hasAnyRole("CLIENTE", "ADMIN")
                        .pathMatchers(HttpMethod.POST,
                                "/api/v1/pedidos", "/api/v1/pedidos/",
                                "/api/v1/pagos", "/api/v1/pagos/",
                                "/api/v1/despachos", "/api/v1/despachos/").hasAnyRole("CLIENTE", "ADMIN")

                        // ---- Todo lo demás: solo administrador ----
                        .anyExchange().hasRole("ADMIN"))
                .build();
    }
}
