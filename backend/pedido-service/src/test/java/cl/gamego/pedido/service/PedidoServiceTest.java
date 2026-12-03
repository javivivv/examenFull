package cl.gamego.pedido.service;

import cl.gamego.pedido.dto.ItemPedidoRequest;
import cl.gamego.pedido.dto.PedidoRequest;
import cl.gamego.pedido.exception.AccesoDenegadoException;
import cl.gamego.pedido.exception.ResourceNotFoundException;
import cl.gamego.pedido.model.Pedido;
import cl.gamego.pedido.repository.PedidoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PedidoServiceTest {
    @Mock
    private PedidoRepository repository;

    @InjectMocks
    private PedidoService service;

    @Test
    void buscarPorId_debeRetornarRegistroCuandoExiste() {
        Pedido entidad = new Pedido();
        entidad.setId(1L);
        when(repository.findById(1L)).thenReturn(Optional.of(entidad));

        Pedido resultado = service.buscarPorId(1L);

        assertEquals(1L, resultado.getId());
        verify(repository).findById(1L);
    }

    @Test
    void buscarPorId_debeLanzarExcepcionCuandoNoExiste() {
        when(repository.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.buscarPorId(99L));
    }

    @Test
    void cambiarEstado_debeActualizarYNormalizarElEstado() {
        Pedido entidad = new Pedido();
        entidad.setId(1L);
        entidad.setEstado("CREADO");
        when(repository.findById(1L)).thenReturn(Optional.of(entidad));
        when(repository.save(org.mockito.ArgumentMatchers.any(Pedido.class))).thenAnswer(i -> i.getArgument(0));

        Pedido resultado = service.cambiarEstado(1L, " pagado ");

        assertEquals("PAGADO", resultado.getEstado());
    }

    @Test
    void crear_clienteNoPuedeComprarANombreDeOtro() {
        PedidoRequest request = new PedidoRequest(1L, List.of(new ItemPedidoRequest(10L, 1)));

        // El token dice que el usuario es el cliente 2, pero el pedido viene a nombre del cliente 1
        assertThrows(AccesoDenegadoException.class, () -> service.crear(request, 2L, "CLIENTE"));
        verify(repository, never()).save(any());
    }

    @Test
    void listarDeCliente_debeBuscarSoloLosPedidosDeEseCliente() {
        Pedido propio = new Pedido();
        propio.setClienteId(3L);
        when(repository.findByClienteIdOrderByFechaCreacionDesc(3L)).thenReturn(List.of(propio));

        List<Pedido> resultado = service.listarDeCliente(3L);

        assertEquals(1, resultado.size());
        verify(repository).findByClienteIdOrderByFechaCreacionDesc(3L);
    }
}
