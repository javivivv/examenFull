package cl.gamego.despacho.controller;

import cl.gamego.despacho.dto.DespachoRequest;
import cl.gamego.despacho.model.Despacho;
import cl.gamego.despacho.security.Permisos;
import cl.gamego.despacho.service.DespachoService;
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

@Tag(name = "Despachos", description = "Despachos programados de los pedidos")
@RestController
@RequestMapping("/api/v1/despachos")
@RequiredArgsConstructor
public class DespachoController {
    private final DespachoService service;

    @Operation(summary = "Listar despachos", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Lista de despachos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN")
    })
    @GetMapping({"", "/"})
    public CollectionModel<EntityModel<Despacho>> listar() {
        List<EntityModel<Despacho>> recursos = service.listar().stream().map(this::toModel).toList();
        return CollectionModel.of(recursos, linkTo(methodOn(DespachoController.class).listar()).withSelfRel());
    }

    @Operation(summary = "Buscar despacho por id", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Despacho encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe un despacho con ese id")
    })
    @GetMapping("/{id}")
    public EntityModel<Despacho> buscar(@Parameter(description = "Id del despacho") @PathVariable Long id) {
        return toModel(service.buscarPorId(id));
    }

    @Operation(summary = "Programar despacho",
            description = "Programa la entrega de un pedido para dentro de 2 días. Un CLIENTE solo puede hacerlo con sus propios pedidos.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Despacho programado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El pedido es de otro cliente"),
            @ApiResponse(responseCode = "404", description = "No existe el pedido")
    })
    @PostMapping({"", "/"})
    public ResponseEntity<EntityModel<Despacho>> crear(
            @Valid @RequestBody DespachoRequest request,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ID, required = false) Long usuarioId,
            @Parameter(hidden = true) @RequestHeader(value = Permisos.HEADER_ROL, required = false) String rol) {
        Despacho creado = service.crear(request, usuarioId, rol);
        return ResponseEntity.status(HttpStatus.CREATED).body(toModel(creado));
    }

    @Operation(summary = "Eliminar despacho", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Despacho eliminado"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un despacho con ese id")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@Parameter(description = "Id del despacho") @PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private EntityModel<Despacho> toModel(Despacho entidad) {
        return EntityModel.of(entidad,
                linkTo(methodOn(DespachoController.class).buscar(entidad.getId())).withSelfRel(),
                linkTo(methodOn(DespachoController.class).listar()).withRel("todos"));
    }
}
