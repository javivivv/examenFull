import { colorEstadoPedido } from "../utils/formato.js";

// Etiqueta de color con el estado de un pedido (CREADO, PAGADO, ENVIADO...)
export default function EstadoPedido({ estado }) {
    return <span className={`badge text-bg-${colorEstadoPedido(estado)}`}>{estado}</span>;
}