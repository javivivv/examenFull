import { useState } from "react";
import Modal from "react-bootstrap/Modal";
import CampoFormulario from "./CampoFormulario.jsx";
import { rutaImagen } from "../utils/imagenes.js";
import { SECCIONES, aDatosProducto, errorImagen, formularioValido, validarProducto } from "../utils/validacionesProducto.js";

const VACIO = { codigo: "", nombre: "", seccion: "destacados", imagen: "", trailer: "", precio: "", stock: "" };
const SIN_ERRORES = { codigo: "", nombre: "", seccion: "", imagen: "", trailer: "", precio: "", stock: "" };

// Pasa un producto de la API a valores de formulario (los inputs siempre trabajan con texto)
function aValores(producto) {
    if (!producto) return VACIO;
    return {
        codigo: producto.codigo,
        nombre: producto.nombre,
        seccion: producto.seccion,
        imagen: producto.imagen,
        trailer: producto.trailer ?? "",
        precio: String(producto.precio),
        stock: String(producto.stock)
    };
}

// Formulario para crear (producto = null) o editar un producto, dentro de una ventana modal.
// Valida en el navegador antes de enviar; si el backend responde con error, lo muestra arriba.
// onGuardar(datos) debe devolver una promesa: si falla, la ventana queda abierta con el mensaje.
//
// El componente se monta de nuevo cada vez que se abre (ver key en AdminProductos),
// así el formulario siempre parte con los datos del producto elegido.
export default function FormularioProducto({ producto, onGuardar, onCancelar }) {
    const esNuevo = !producto;
    const [valores, setValores] = useState(() => aValores(producto));
    const [errores, setErrores] = useState(SIN_ERRORES);
    const [errorServidor, setErrorServidor] = useState(null);
    const [guardando, setGuardando] = useState(false);

    // Al editar un campo se borra su error: el usuario ve al instante que ya lo corrigió
    const cambiar = (campo) => (valor) => {
        setValores((previo) => ({ ...previo, [campo]: valor }));
        setErrores((previo) => ({ ...previo, [campo]: "" }));
    };

    async function enviar(e) {
        e.preventDefault();
        const nuevosErrores = validarProducto(valores);
        setErrores(nuevosErrores);
        if (!formularioValido(nuevosErrores)) return;

        setGuardando(true);
        setErrorServidor(null);
        try {
            await onGuardar(aDatosProducto(valores));
        } catch (error) {
            setErrorServidor(error.message);
            setGuardando(false);
        }
    }

    // La vista previa se muestra apenas la ruta de la imagen tiene un formato válido
    const imagenValida = errorImagen(valores.imagen) === "";

    return (
        <Modal show onHide={onCancelar} centered size="lg" backdrop={guardando ? "static" : true}>
            <form id="formularioProducto" noValidate onSubmit={enviar}>
                <Modal.Header closeButton closeLabel="Cerrar">
                    <Modal.Title as="h2" className="h5">{esNuevo ? "Nuevo producto" : `Editar: ${producto.nombre}`}</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    {errorServidor && <div className="alert alert-danger" role="alert">{errorServidor}</div>}
                    <div className="row">
                        <div className="col-md-6">
                            <CampoFormulario id="prodCodigo" idError="errorProdCodigo" etiqueta="Código"
                                             placeholder="Ej: god-of-war" valor={valores.codigo} onChange={cambiar("codigo")} error={errores.codigo} />
                        </div>
                        <div className="col-md-6">
                            <CampoFormulario id="prodNombre" idError="errorProdNombre" etiqueta="Nombre"
                                             placeholder="Ej: God of War" valor={valores.nombre} onChange={cambiar("nombre")} error={errores.nombre} />
                        </div>
                        <div className="col-md-4">
                            <CampoFormulario id="prodPrecio" idError="errorProdPrecio" etiqueta="Precio (CLP)" tipo="number"
                                             placeholder="Ej: 19990" valor={valores.precio} onChange={cambiar("precio")} error={errores.precio} />
                        </div>
                        <div className="col-md-4">
                            <CampoFormulario id="prodStock" idError="errorProdStock" etiqueta="Stock" tipo="number"
                                             placeholder="Ej: 10" valor={valores.stock} onChange={cambiar("stock")} error={errores.stock} />
                        </div>
                        <div className="col-md-4">
                            <div className="mb-3">
                                <label htmlFor="prodSeccion" className="form-label">Sección</label>
                                <select id="prodSeccion" className={`form-select${errores.seccion ? " is-invalid" : ""}`}
                                        value={valores.seccion} onChange={(e) => cambiar("seccion")(e.target.value)}>
                                    {SECCIONES.map((s) => (
                                        <option key={s} value={s}>{s === "destacados" ? "Destacados" : "Otros productos"}</option>
                                    ))}
                                </select>
                                <small className="invalid-feedback">{errores.seccion}</small>
                            </div>
                        </div>
                        <div className="col-md-8">
                            <CampoFormulario id="prodImagen" idError="errorProdImagen" etiqueta="Imagen"
                                             placeholder="imagenes/archivo.jpg o https://..." valor={valores.imagen} onChange={cambiar("imagen")} error={errores.imagen} />
                        </div>
                        <div className="col-md-4 text-center">
                            {imagenValida && (
                                <img src={rutaImagen(valores.imagen.trim())} alt="Vista previa" className="img-fluid rounded" style={{ maxHeight: 110 }} />
                            )}
                        </div>
                        <div className="col-12">
                            <CampoFormulario id="prodTrailer" idError="errorProdTrailer" etiqueta="Tráiler (opcional)"
                                             placeholder="https://www.youtube.com/watch?v=..." valor={valores.trailer} onChange={cambiar("trailer")} error={errores.trailer} />
                        </div>
                    </div>
                </Modal.Body>
                <Modal.Footer>
                    <button type="button" className="btn btn-outline-secondary" onClick={onCancelar} disabled={guardando}>Cancelar</button>
                    <button type="submit" className="btn btn-gamego" disabled={guardando}>
                        {guardando ? "Guardando…" : esNuevo ? "Crear producto" : "Guardar cambios"}
                    </button>
                </Modal.Footer>
            </form>
        </Modal>
    );
}