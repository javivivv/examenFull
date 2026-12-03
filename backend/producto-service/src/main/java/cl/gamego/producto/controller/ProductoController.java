package cl.gamego.producto.controller;

import cl.gamego.producto.dto.ProductoRequest;
import cl.gamego.producto.dto.StockRequest;
import cl.gamego.producto.model.Producto;
import cl.gamego.producto.service.ProductoService;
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

@Tag(name = "Productos", description = "Catálogo de videojuegos y su stock")
@RestController
@RequestMapping("/api/v1/productos")
@RequiredArgsConstructor
public class ProductoController {
    private final ProductoService service;

    @Operation(summary = "Listar productos", description = "Catálogo completo de la tienda. Público: no requiere token.")
    @SecurityRequirements
    @ApiResponse(responseCode = "200", description = "Lista de productos")
    @GetMapping({"", "/"})
    public CollectionModel<EntityModel<Producto>> listar() {
        List<EntityModel<Producto>> recursos = service.listar().stream().map(this::toModel).toList();
        return CollectionModel.of(recursos, linkTo(methodOn(ProductoController.class).listar()).withSelfRel());
    }

    @Operation(summary = "Buscar producto por id", description = "Público: no requiere token.")
    @SecurityRequirements
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Producto encontrado"),
            @ApiResponse(responseCode = "404", description = "No existe un producto con ese id")
    })
    @GetMapping("/{id}")
    public EntityModel<Producto> buscar(@Parameter(description = "Id del producto") @PathVariable Long id) {
        return toModel(service.buscarPorId(id));
    }

    @Operation(summary = "Crear producto", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "201", description = "Producto creado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "409", description = "Ya existe un producto con ese código")
    })
    @PostMapping({"", "/"})
    public ResponseEntity<EntityModel<Producto>> crear(@Valid @RequestBody ProductoRequest request) {
        Producto creado = service.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(toModel(creado));
    }

    @Operation(summary = "Actualizar producto", description = "Reemplaza todos los datos del producto. Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Producto actualizado"),
            @ApiResponse(responseCode = "400", description = "Datos inválidos"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un producto con ese id")
    })
    @PutMapping("/{id}")
    public EntityModel<Producto> actualizar(@Parameter(description = "Id del producto") @PathVariable Long id,
                                            @Valid @RequestBody ProductoRequest request) {
        return toModel(service.actualizar(id, request));
    }

    @Operation(summary = "Descontar stock",
            description = "Resta unidades del stock. La usa pedido-service internamente al confirmar una compra; desde afuera solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "200", description = "Stock descontado"),
            @ApiResponse(responseCode = "404", description = "No existe un producto con ese id"),
            @ApiResponse(responseCode = "409", description = "Stock insuficiente")
    })
    @PostMapping("/{id}/descontar-stock")
    public EntityModel<Producto> descontarStock(@Parameter(description = "Id del producto") @PathVariable Long id,
                                                @Valid @RequestBody StockRequest request) {
        return toModel(service.descontarStock(id, request.getCantidad()));
    }

    @Operation(summary = "Eliminar producto", description = "Solo ADMIN.")
    @ApiResponses({
            @ApiResponse(responseCode = "204", description = "Producto eliminado"),
            @ApiResponse(responseCode = "401", description = "Sin token o token inválido"),
            @ApiResponse(responseCode = "403", description = "El usuario no es ADMIN"),
            @ApiResponse(responseCode = "404", description = "No existe un producto con ese id")
    })
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@Parameter(description = "Id del producto") @PathVariable Long id) {
        service.eliminar(id);
        return ResponseEntity.noContent().build();
    }

    private EntityModel<Producto> toModel(Producto entidad) {
        return EntityModel.of(entidad,
                linkTo(methodOn(ProductoController.class).buscar(entidad.getId())).withSelfRel(),
                linkTo(methodOn(ProductoController.class).listar()).withRel("todos"));
    }
}
