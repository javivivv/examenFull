import { useCallback, useEffect, useState } from "react";
import FormularioProducto from "../FormularioProducto.jsx";
import ModalConfirmacion from "../ModalConfirmacion.jsx";
import { actualizarProducto, crearProducto, eliminarProducto, listarProductosAdmin } from "../../api/cliente.js";
import { moneda } from "../../utils/formato.js";
import { rutaImagen } from "../../utils/imagenes.js";

// CRUD de productos: listar (GET), crear (POST), editar (PUT) y eliminar (DELETE).
export default function AdminProductos() {
    const [productos, setProductos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState(null);
    const [aviso, setAviso] = useState(null);

    // edicion: null = formulario cerrado | { producto: null } = nuevo | { producto } = editar
    const [edicion, setEdicion] = useState(null);
    const [aEliminar, setAEliminar] = useState(null);
    const [eliminando, setEliminando] = useState(false);

    const cargar = useCallback(async () => {
        setCargando(true);
        setError(null);
        try {
            setProductos(await listarProductosAdmin());
        } catch (e) {
            setError(e.message);
        } finally {
            setCargando(false);
        }
    }, []);

    useEffect(() => {
        cargar();
    }, [cargar]);

    async function guardar(datos) {
        // Si falla, el error sube a FormularioProducto, que lo muestra y queda abierto
        const guardado = edicion.producto
            ? await actualizarProducto(edicion.producto.id, datos)
            : await crearProducto(datos);
        setAviso(`Producto "${guardado.nombre}" ${edicion.producto ? "actualizado" : "creado"} correctamente.`);
        setEdicion(null);
        cargar();
    }

    async function confirmarEliminacion() {
        setEliminando(true);
        try {
            await eliminarProducto(aEliminar.id);
            setAviso(`Producto "${aEliminar.nombre}" eliminado.`);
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
        <section aria-labelledby="tituloAdminProductos">
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h3 id="tituloAdminProductos" className="h5 mb-0">Productos ({productos.length})</h3>
                <button type="button" id="btnNuevoProducto" className="btn btn-gamego btn-sm"
                        onClick={() => { setAviso(null); setEdicion({ producto: null }); }}>
                    + Nuevo producto
                </button>
            </div>

            {aviso && <div className="alert alert-success" role="status">{aviso}</div>}
            {error && <div className="alert alert-danger" role="alert">{error}</div>}
            {cargando && <p>Cargando productos…</p>}

            {!cargando && (
                <div className="table-responsive">
                    <table className="table table-dark table-hover align-middle">
                        <thead>
                        <tr>
                            <th scope="col">Imagen</th>
                            <th scope="col">Código</th>
                            <th scope="col">Nombre</th>
                            <th scope="col">Sección</th>
                            <th scope="col" className="text-end">Precio</th>
                            <th scope="col" className="text-end">Stock</th>
                            <th scope="col" className="text-end">Acciones</th>
                        </tr>
                        </thead>
                        <tbody>
                        {productos.map((p) => (
                            <tr key={p.id}>
                                <td><img src={rutaImagen(p.imagen)} alt="" width="48" height="48" className="rounded object-fit-cover" /></td>
                                <td><code>{p.codigo}</code></td>
                                <td>{p.nombre}</td>
                                <td>{p.seccion}</td>
                                <td className="text-end">{moneda.format(p.precio)}</td>
                                <td className={`text-end${p.stock === 0 ? " text-danger fw-bold" : ""}`}>{p.stock}</td>
                                <td className="text-end text-nowrap">
                                    <button type="button" className="btn btn-outline-light btn-sm me-2"
                                            onClick={() => { setAviso(null); setEdicion({ producto: p }); }}>
                                        Editar
                                    </button>
                                    <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => setAEliminar(p)}>
                                        Eliminar
                                    </button>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            )}

            {edicion && (
                <FormularioProducto
                    key={edicion.producto?.id ?? "nuevo"}
                    producto={edicion.producto}
                    onGuardar={guardar}
                    onCancelar={() => setEdicion(null)}
                />
            )}

            <ModalConfirmacion
                show={aEliminar !== null}
                titulo="Eliminar producto"
                mensaje={aEliminar && `¿Seguro que quieres eliminar "${aEliminar.nombre}"? Esta acción no se puede deshacer.`}
                procesando={eliminando}
                onConfirmar={confirmarEliminacion}
                onCancelar={() => setAEliminar(null)}
            />
        </section>
    );
}