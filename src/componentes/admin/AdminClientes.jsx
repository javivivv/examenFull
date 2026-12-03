import { useCallback, useEffect, useState } from "react";
import ModalConfirmacion from "../ModalConfirmacion.jsx";
import { eliminarCliente, listarClientes } from "../../api/cliente.js";
import { useSesion } from "../../hooks/useSesion.js";
import { formatearFechaHora } from "../../utils/formato.js";

// Cuentas registradas. El backend nunca envía las contraseñas (ni siquiera su hash).
export default function AdminClientes() {
    const { cliente: yo } = useSesion();
    const [clientes, setClientes] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [aviso, setAviso] = useState(null);
    const [aEliminar, setAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    const cargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setClientes(await listarClientes());
        } catch (e) {
            setError(e.message);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function confirmarEliminacion() {
        setEliminando(true);
        try {
            await eliminarCliente(aEliminar.id);
            setAviso(`Cuenta de ${aEliminar.email} eliminada.`);
            setAEliminar(null);
            cargar();
        } catch (e) {
            setError(e.message);
            setAEliminar(null);
        } finally {
            setEliminando(false);
        }
    }

    return (
        <section aria-labelledby="tituloAdminClientes">
            <h3 id="tituloAdminClientes" className="h5 mb-3">Clientes ({clientes.length})</h3>

            {aviso && <div className="alert alert-success" role="status">{aviso}</div>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {cargando && <p>Cargando clientes…</p>}

            {!cargando && (
                <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle">
                        <thead>
                        <tr>
                            <th scope="col">ID</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Correo</th>
                            <th scope="col">Rol</th>
                            <th scope="col">Registrado</th>
                            <th scope="col" className="text-end">Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        {clientes.map((c) => (
                            <tr key={c.id}>
                                <td>{c.id}</td>
                                <td>{c.nombre}</td>
                                <td>{c.email}</td>
                                <td>
                                    <span className={`badge ${c.rol === "ADMIN" ? "text-bg-warning" : "text-bg-secondary"}`}>{c.rol}</span>
                                </td>
                                <td className="text-nowrap">{formatearFechaHora(c.creadoEn)}</td>
                                <td className="text-end">
                                    {/* Un administrador no puede eliminar su propia cuenta desde aquí */}
                                    <button type="button" className="btn btn-outline-danger btn-sm"
                                            disabled={c.id === yo?.id} onClick={() => { setAviso(null); setAEliminar(c); }}>
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            <ModalConfirmacion
                show={aEliminar !== null}
                titulo="Eliminar cuenta"
                mensaje={aEliminar && `¿Seguro que quieres eliminar la cuenta de ${aEliminar.email}? Sus pedidos se conservan.`}
                procesando={eliminando}
                onConfirmar={confirmarEliminacion}
                onCancelar={() => setAEliminar(null)}
            />
        </section>
    );
}