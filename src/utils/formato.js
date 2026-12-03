// Dinero en pesos chilenos, por ejemplo: $12.000
export const moneda = new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0
});

// "2026-12-02T23:40:12.123" -> "02-12-2026 23:40"
// Se arma a mano (sin new Date) para no sufrir desfases de zona horaria.
export function formatearFechaHora(iso) {
    const [fecha, hora = ""] = String(iso ?? "").split("T");
    const [anio, mes, dia] = fecha.split("-");
    if (!anio || !mes || !dia) return String(iso ?? "");
    return `${dia}-${mes}-${anio}${hora ? " " + hora.slice(0, 5) : ""}`;
}

// Estados por los que pasa un pedido y el color de Bootstrap con que se muestran
export const ESTADOS_PEDIDO = ["CREADO", "PAGADO", "ENVIADO", "ENTREGADO", "CANCELADO"];

export function colorEstadoPedido(estado) {
    switch (estado) {
        case "PAGADO": return "info";
        case "ENVIADO": return "primary";
        case "ENTREGADO": return "success";
        case "CANCELADO": return "danger";
        default: return "secondary";
    }
}