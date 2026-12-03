package cl.gamego.pago.controller;

import cl.gamego.pago.dto.PagoRequest;
import cl.gamego.pago.model.Pago;
import cl.gamego.pago.security.Permisos;
import cl.gamego.pago.service.PagoService;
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

@Tag(name = "Pagos", description = "Pagos simulados de los pedidos")
@RestController
@RequestMapping("/api/v1/pagos")
@RequiredArgsConstructor
public class PagoController {
    private final PagoService service;

    @Operation(summary = "Listar pagos", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de pagos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN")
    })
    @GetMapping({"", "/"})
    public CollectionModel<EntityModel<Pago>> listar() {
        List<EntityModel<Pago>> recursos = service.listar().stream().map(this::toModel).toList();
        return CollectionModel.of(recursos, linkTo(methodOn(PagoController.class).listar()).withSelfRel());
    }

    @Operation(summary = "Buscar pago por id", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Pago encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe un pago con ese id")
    })
    @GetMapping("/{id}")
    public EntityModel<Pago> buscar(@Parameter(description = "Id del pago") @PathVariable Long id) {
        return toModel(service.buscarPorId(id));
    }

    @Operation(summary = "Pagar un pedido",
            description = "El monto se toma del pedido (no del cliente) y el pedido pasa a PAGADO. "
                    + "Un CLIENTE solo puede pagar sus propios pedidos. Simulación: siempre queda APROBADO.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Pago registrado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El pedido es de otro cliente"),
            @ApiResponse(responseCode = "404", description = "No existe el pedido"),
            @ApiResponse(responseCode = "409", description = "El pedido ya estaba pagado")
    })
    @PostMapping({"", "/"})
    public ResponseEntity<EntityModel<Pago>> crear(
            @Valid @RequestBody PagoRequest request,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ID, required = false) Long usuarioId,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ROL, required = false) String rol) {
        Pago creado = service.crear(request, usuarioId, rol);
        return ResponseEntity.status(HttpStatus.CREATED).body(toModel(creado));
    }

    @Operation(summary = "Eliminar pago", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Pago eliminado"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un pago con ese id")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@Parameter(description = "Id del pago") @PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private EntityModel<Pago> toModel(Pago entidad) {
        return EntityModel.of(entidad,
                linkTo(methodOn(PagoController.class).buscar(entidad.getId())).withSelfRel(),
                linkTo(methodOn(PagoController.class).listar()).withRel("todos"));
    }
}
