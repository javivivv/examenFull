package cl.gamego.pedido.repository;

import cl.gamego.pedido.model.Pedido;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PedidoRepository extends JpaRepository<Pedido, Long> {
    /** Pedidos de un cliente, del más reciente al más antiguo ("mis pedidos"). */
    List<Pedido> findByClienteIdOrderByFechaCreacionDesc(Long clienteId);
}
