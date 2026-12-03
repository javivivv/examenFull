import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import EstadoPedido from "../componentes/EstadoPedido.jsx";
import LayoutPagina from "../componentes/LayoutPagina.jsx";
import { listarMisPedidos } from "../api/cliente.js";
import { formatearFechaHora, moneda } from "../utils/formato.js";

// Pantalla /mis-pedidos (requiere sesión). Muestra solo los pedidos del usuario:
// el backend toma su id desde el token, así que no puede ver pedidos de otros.
export default function PaginaMisPedidos() {
    const [pedidos, setPedidos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        let activo = true; // evita actualizar el estado si el usuario salió de la página antes de la respuesta
        listarMisPedidos()
            .then((lista) => activo && setPedidos(lista))
            .catch((e) => activo && setError(e.message))
            .finally(() => activo && setCargando(false));
        return () => {
            activo = false;
        };
    }, []);

    return (
        <LayoutPagina titulo="Mis pedidos" ancho="col-12 col-lg-9">
            {cargando && <p>Cargando tus pedidos…</p>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}

            {!cargando && !error && pedidos.length === 0 && (
                <div className="text-center my-5">
                    <p>Todavía no has hecho ninguna compra.</p>
                    <Link to="/" className="btn btn-gamego">Ir a la tienda</Link>
                </div>
            )}

            {pedidos.map((p) => (
                <article key={p.id} className="card mb-3">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <span><strong>Pedido #{p.id}</strong> · {formatearFechaHora(p.fechaCreacion)}</span>
                        <EstadoPedido estado={p.estado} />
                    </div>
                    <ul className="list-group list-group-flush">
                        {p.items.map((i) => (
                            <li key={i.id ?? i.productoId} className="list-group-item d-flex justify-content-between">
                                <span>{i.cantidad} × {i.nombreProducto}</span>
                                <span>{moneda.format(i.precioUnitario * i.cantidad)}</span>
                            </li>
                        ))}
                    </ul>
                    <div className="card-footer d-flex justify-content-between">
                        <span>Total</span>
                        <strong>{moneda.format(p.total)}</strong>
                    </div>
                </article>
            ))}
        </LayoutPagina>
    );
}