import { useCallback, useEffect, useState } from "react";
import EstadoPedido from "../EstadoPedido.jsx";
import { cambiarEstadoPedido, listarPedidos } from "../../api/cliente.js";
import { ESTADOS_PEDIDO, formatearFechaHora, moneda } from "../../utils/formato.js";

// Todos los pedidos de la tienda. El administrador puede cambiar su estado (PATCH).
export default function AdminPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [actualizando, setActualizando] = useState(null); // id del pedido que se está guardando

    const cargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            const lista = await listarPedidos();
            setPedidos([...lista].sort((a, b) => b.id - a.id)); // más recientes primero
        } catch (e) {
            setError(e.message);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function cambiarEstado(pedido, estado) {
        setActualizando(pedido.id);
        setError(null);
        try {
            const actualizado = await cambiarEstadoPedido(pedido.id, estado);
            setPedidos((lista) => lista.map((p) => (p.id === pedido.id ? { ...p, estado: actualizado.estado } : p)));
        } catch (e) {
            setError(`No se pudo cambiar el estado del pedido #${pedido.id}: ${e.message}`);
        } finally {
            setActualizando(null);
        }
    }

    return (
        <section aria-labelledby="tituloAdminPedidos">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 id="tituloAdminPedidos" className="h5 mb-0">Pedidos ({pedidos.length})</h3>
                <button type="button" className="btn btn-outline-light btn-sm" onClick={cargar}>Actualizar</button>
            </div>

            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {cargando && <p>Cargando pedidos…</p>}
            {!cargando && pedidos.length === 0 && <p>Aún no hay pedidos.</p>}

            {!cargando && pedidos.length > 0 && (
                <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle">
                        <thead>
                        <tr>
                            <th scope="col">#</th>
                            <th scope="col">Cliente</th>
                            <th scope="col">Fecha</th>
                            <th scope="col">Productos</th>
                            <th scope="col" className="text-end">Total</th>
                            <th scope="col">Estado</th>
                            <th scope="col">Cambiar estado</th>
                        </tr>
                        </thead>
                        <tbody>
                        {pedidos.map((p) => (
                            <tr key={p.id}>
                                <td>{p.id}</td>
                                <td>ID {p.clienteId}</td>
                                <td className="text-nowrap">{formatearFechaHora(p.fechaCreacion)}</td>
                                <td>
                                    {p.items.map((i) => (
                                        <div key={i.id ?? i.productoId} className="small">{i.cantidad} × {i.nombreProducto}</div>
                                    ))}
                                </td>
                                <td className="text-end">{moneda.format(p.total)}</td>
                                <td><EstadoPedido estado={p.estado} /></td>
                                <td>
                                    <select
                                        className="form-select form-select-sm"
                                        aria-label={`Estado del pedido ${p.id}`}
                                        value={p.estado}
                                        disabled={actualizando === p.id}
                                        onChange={(e) => cambiarEstado(p, e.target.value)}
                                    >
                                        {ESTADOS_PEDIDO.map((estado) => <option key={estado} value={estado}>{estado}</option>)}
                                    </select>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}
        </section>
    );
}