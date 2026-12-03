package cl.gamego.cliente.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.servers.Server;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.util.List;

/**
 * Documentación OpenAPI (Swagger) del servicio.
 *  - servers: las pruebas de Swagger ("Try it out") se envían al API Gateway, que es donde se valida el token.
 *  - bearerAuth: agrega el botón "Authorize" para pegar el access token que entrega el login.
 */
@Configuration
public class OpenApiConfig {
    private static final String ESQUEMA = "bearerAuth";

    @Bean
    public OpenAPI apiInfo(@Value("${app.gateway-url:http://localhost:8080}") String gatewayUrl) {
        return new OpenAPI()
                .info(new Info()
                        .title("Cliente Service")
                        .version("v1")
                        .description("Cuentas, inicio de sesión con JWT (access + refresh token), roles y mensajes de contacto."))
                .servers(List.of(new Server().url(gatewayUrl).description("API Gateway")))
                .components(new Components().addSecuritySchemes(ESQUEMA, new SecurityScheme()
                        .type(SecurityScheme.Type.HTTP)
                        .scheme("bearer")
                        .bearerFormat("JWT")
                        .description("Pegue aquí el accessToken que entrega POST /api/v1/clientes/login")))
                .addSecurityItem(new SecurityRequirement().addList(ESQUEMA));
    }
}
