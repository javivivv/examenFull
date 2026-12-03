import Modal from "react-bootstrap/Modal";

// Ventana para confirmar acciones que no se pueden deshacer (ej: eliminar un producto).
// Se usa en lugar de window.confirm() porque se ve igual que el resto del sitio.
export default function ModalConfirmacion({ show, titulo, mensaje, textoConfirmar = "Eliminar", procesando, onConfirmar, onCancelar }) {
    return (
        <Modal show={show} onHide={onCancelar} centered>
            <Modal.Header closeButton closeLabel="Cerrar">
                <Modal.Title as="h2" className="h5">{titulo}</Modal.Title>
            </Modal.Header>
            <Modal.Body>{mensaje}</Modal.Body>
            <Modal.Footer>
                <button type="button" className="btn btn-outline-secondary" onClick={onCancelar} disabled={procesando}>
                    Cancelar
                </button>
                <button type="button" className="btn btn-danger" onClick={onConfirmar} disabled={procesando}>
                    {procesando ? "Procesando…" : textoConfirmar}
                </button>
            </Modal.Footer>
        </Modal>
    );
}