package cl.gamego.pedido.controller;

import cl.gamego.pedido.dto.EstadoRequest;
import cl.gamego.pedido.dto.PedidoRequest;
import cl.gamego.pedido.exception.AccesoDenegadoException;
import cl.gamego.pedido.model.Pedido;
import cl.gamego.pedido.security.Permisos;
import cl.gamego.pedido.service.PedidoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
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

@Tag(name = "Pedidos", description = "Pedidos de compra con uno o más videojuegos")
@RestController
@RequestMapping("/api/v1/pedidos")
@RequiredArgsConstructor
public class PedidoController {
    private final PedidoService service;

    @Operation(summary = "Listar todos los pedidos", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de pedidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN")
    })
    @GetMapping({"", "/"})
    public CollectionModel<EntityModel<Pedido>> listar() {
        List<EntityModel<Pedido>> recursos = service.listar().stream().map(this::toModel).toList();
        return CollectionModel.of(recursos, linkTo(methodOn(PedidoController.class).listar()).withSelfRel());
    }

    @Operation(summary = "Mis pedidos", description = "Pedidos del usuario que inició sesión (CLIENTE o ADMIN).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pedidos del usuario, del más reciente al más antiguo"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido")
    })
    @GetMapping("/mios")
    public CollectionModel<EntityModel<Pedido>> misPedidos(
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ID, required = false) Long usuarioId) {
        if (usuarioId == null) {
            throw new AccesoDenegadoException("Debes iniciar sesión para ver tus pedidos");
        }
        List<EntityModel<Pedido>> recursos = service.listarDeCliente(usuarioId).stream().map(this::toModel).toList();
        return CollectionModel.of(recursos);
    }

    @Operation(summary = "Buscar pedido por id", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pedido encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe un pedido con ese id")
    })
    @GetMapping("/{id}")
    public EntityModel<Pedido> buscar(@Parameter(description = "Id del pedido") @PathVariable Long id) {
        return toModel(service.buscarPorId(id));
    }

    @Operation(summary = "Crear pedido",
            description = "Valida el cliente, revisa y descuenta el stock y calcula el total. "
                    + "Un CLIENTE solo puede crear pedidos a su propio nombre (clienteId = id de su token).")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Pedido creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "Intenta crear un pedido a nombre de otro cliente"),
            @ApiResponse(responseCode = "404", description = "No existe el cliente o algún producto"),
            @ApiResponse(responseCode = "409", description = "Stock insuficiente")
    })
    @PostMapping({"", "/"})
    public ResponseEntity<EntityModel<Pedido>> crear(
            @Valid @RequestBody PedidoRequest request,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ID, required = false) Long usuarioId,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ROL, required = false) String rol) {
        Pedido creado = service.crear(request, usuarioId, rol);
        return ResponseEntity.status(HttpStatus.CREATED).body(toModel(creado));
    }

    @Operation(summary = "Cambiar estado del pedido",
            description = "Ej: CREADO, PAGADO, ENVIADO, ENTREGADO. Solo ADMIN (pago-service lo usa internamente).")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Estado actualizado"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un pedido con ese id")
    })
    @PatchMapping("/{id}/estado")
    public EntityModel<Pedido> cambiarEstado(@Parameter(description = "Id del pedido") @PathVariable Long id,
                                             @Valid @RequestBody EstadoRequest request) {
        return toModel(service.cambiarEstado(id, request.getEstado()));
    }

    @Operation(summary = "Eliminar pedido", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Pedido eliminado"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un pedido con ese id")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@Parameter(description = "Id del pedido") @PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private EntityModel<Pedido> toModel(Pedido entidad) {
        return EntityModel.of(entidad,
                linkTo(methodOn(PedidoController.class).buscar(entidad.getId())).withSelfRel(),
                linkTo(methodOn(PedidoController.class).listar()).withRel("todos"));
    }
}
