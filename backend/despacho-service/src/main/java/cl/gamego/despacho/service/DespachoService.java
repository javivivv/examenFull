package cl.gamego.despacho.service;

import cl.gamego.despacho.dto.*;
import cl.gamego.despacho.exception.ResourceNotFoundException;
import cl.gamego.despacho.model.Despacho;
import cl.gamego.despacho.repository.DespachoRepository;
import cl.gamego.despacho.security.Permisos;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DespachoService {
    private final DespachoRepository repository;
    private final WebClient.Builder webClientBuilder;

    @Value("${services.pedido.url:http://PEDIDO-SERVICE}")
    private String pedidoServiceUrl;

    public List<Despacho> listar() { return repository.findAll(); }
    public Despacho buscarPorId(Long id) { return repository.findById(id).orElseThrow(() -> new ResourceNotFoundException("No existe despacho con ID " + id)); }

    /** Creación sin usuario: la usan llamadas internas y las pruebas. */
    public Despacho crear(DespachoRequest request) {
        return crear(request, null, null);
    }

    /** Programa el despacho de un pedido. Un CLIENTE solo puede hacerlo con pedidos propios. */
    public Despacho crear(DespachoRequest request, Long usuarioId, String rol) {
        PedidoResponse pedido = webClientBuilder.build().get()
                .uri(pedidoServiceUrl + "/api/v1/pedidos/{id}", request.getPedidoId())
                .retrieve().bodyToMono(PedidoResponse.class).block();
        Permisos.verificarPropietario(pedido.clienteId(), usuarioId, rol);
        Despacho despacho = Despacho.builder()
                .pedidoId(pedido.id())
                .direccion(request.getDireccion())
                .comuna(request.getComuna())
                .estado("PROGRAMADO")
                .fechaProgramada(LocalDate.now().plusDays(2))
                .build();
        log.info("Despacho programado para pedido {}", pedido.id());
        return repository.save(despacho);
    }

    public void eliminar(Long id) { repository.delete(buscarPorId(id)); }
}
