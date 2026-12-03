package cl.gamego.cliente.controller;

import cl.gamego.cliente.dto.AuthResponse;
import cl.gamego.cliente.dto.ContactoRequest;
import cl.gamego.cliente.dto.LoginRequest;
import cl.gamego.cliente.dto.RefreshRequest;
import cl.gamego.cliente.dto.RegistroRequest;
import cl.gamego.cliente.exception.ResourceNotFoundException;
import cl.gamego.cliente.exception.TokenInvalidoException;
import cl.gamego.cliente.model.Cliente;
import cl.gamego.cliente.model.MensajeContacto;
import cl.gamego.cliente.security.JwtService;
import cl.gamego.cliente.service.ClienteService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.hateoas.CollectionModel;
import org.springframework.hateoas.EntityModel;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static org.springframework.hateoas.server.mvc.WebMvcLinkBuilder.*;

@Tag(name = "Clientes", description = "Cuentas de usuario, inicio de sesión con JWT y mensajes de contacto")
@RestController
@RequestMapping("/api/v1/clientes")
@RequiredArgsConstructor
public class ClienteController {
    private final ClienteService service;
    private final JwtService jwtService;

    @Operation(summary = "Listar clientes", description = "Solo ADMIN. Nunca incluye las contraseñas.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de clientes"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN")
    })
    @GetMapping({"", "/"})
    public CollectionModel<EntityModel<Cliente>> listar() {
        List<EntityModel<Cliente>> recursos = service.listar().stream().map(this::toModel).toList();
        return CollectionModel.of(recursos, linkTo(methodOn(ClienteController.class).listar()).withSelfRel());
    }

    @Operation(summary = "Buscar cliente por id", description = "Solo ADMIN (pedido-service lo usa internamente).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Cliente encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe un cliente con ese id")
    })
    @GetMapping("/{id}")
    public EntityModel<Cliente> buscar(@Parameter(description = "Id del cliente") @PathVariable Long id) {
        return toModel(service.buscarPorId(id));
    }

    /** Crea la cuenta (siempre con rol CLIENTE) y deja la sesión iniciada entregando los tokens. */
    @Operation(summary = "Registrar cuenta", description = "Público. La cuenta siempre queda con rol CLIENTE y la sesión iniciada.")
    @SecurityRequirements
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Cuenta creada; entrega access token y refresh token"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "409", description = "Ya existe una cuenta con ese correo")
    })
    @PostMapping("/registro")
    public ResponseEntity<AuthResponse> registrar(@Valid @RequestBody RegistroRequest request) {
        Cliente creado = service.registrar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(respuestaConTokens(creado));
    }

    /** Valida correo y contraseña (BCrypt) y entrega access token + refresh token. */
    @Operation(summary = "Iniciar sesión",
            description = "Público. Entrega un access token (15 min) y un refresh token (7 días). "
                    + "Copie el accessToken y péguelo en el botón Authorize para probar los endpoints protegidos.")
    @SecurityRequirements
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Credenciales correctas"),
            @ApiResponse(responseCode = "401", description = "Correo o contraseña incorrectos")
    })
    @PostMapping("/login")
    public AuthResponse iniciarSesion(@Valid @RequestBody LoginRequest request) {
        return respuestaConTokens(service.iniciarSesion(request));
    }

    /** Cambia un refresh token válido por un par de tokens nuevos (renovación de la sesión). */
    @Operation(summary = "Renovar sesión", description = "Público. Cambia un refresh token válido por un par de tokens nuevos.")
    @SecurityRequirements
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Tokens renovados"),
            @ApiResponse(responseCode = "401", description = "Refresh token inválido, vencido o de una cuenta eliminada")
    })
    @PostMapping("/refresh")
    public AuthResponse renovar(@Valid @RequestBody RefreshRequest request) {
        Long idCliente = jwtService.validarRefreshToken(request.getRefreshToken());
        Cliente cliente;
        try {
            cliente = service.buscarPorId(idCliente);
        } catch (ResourceNotFoundException e) {
            // El token era válido, pero la cuenta ya no existe: se trata como sesión inválida (401)
            throw new TokenInvalidoException();
        }
        return respuestaConTokens(cliente);
    }

    @Operation(summary = "Enviar mensaje de contacto", description = "Público. Guarda el comentario o sugerencia.")
    @SecurityRequirements
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Mensaje guardado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos")
    })
    @PostMapping("/contacto")
    public ResponseEntity<MensajeContacto> contacto(@Valid @RequestBody ContactoRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.guardarContacto(request));
    }

    @Operation(summary = "Eliminar cliente", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Cliente eliminado"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un cliente con ese id")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@Parameter(description = "Id del cliente") @PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private AuthResponse respuestaConTokens(Cliente cliente) {
        return new AuthResponse(
                jwtService.generarAccessToken(cliente),
                jwtService.generarRefreshToken(cliente),
                "Bearer",
                jwtService.segundosAccess(),
                cliente);
    }

    private EntityModel<Cliente> toModel(Cliente entidad) {
        return EntityModel.of(entidad,
                linkTo(methodOn(ClienteController.class).buscar(entidad.getId())).withSelfRel(),
                linkTo(methodOn(ClienteController.class).listar()).withRel("todos"));
    }
}
