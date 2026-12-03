import { useEffect, useState } from "react";
import { CLAVE_SESION, EVENTO_SESION, cerrarSesion as borrarSesion, leerCliente } from "../utils/sesion.js";

// Entrega el cliente con sesión iniciada (o null), si es administrador y una función para cerrar sesión.
// Se actualiza solo cuando la sesión cambia:
//   - en esta pestaña (por ejemplo, si la sesión expiró y no se pudo renovar), con EVENTO_SESION
//   - en otra pestaña (cerró sesión allá), con el evento "storage" del navegador
export function useSesion() {
    const [cliente, setCliente] = useState(leerCliente);

    useEffect(() => {
        const actualizar = () => setCliente(leerCliente());
        function alCambiarAlmacenamiento(e) {
            if (e.key === CLAVE_SESION) actualizar();
        }
        window.addEventListener(EVENTO_SESION, actualizar);
        window.addEventListener("storage", alCambiarAlmacenamiento);
        return () => {
            window.removeEventListener(EVENTO_SESION, actualizar);
            window.removeEventListener("storage", alCambiarAlmacenamiento);
        };
    }, []);

    function cerrarSesion() {
        borrarSesion();
        setCliente(null);
    }

    return {
        cliente,
        sesionIniciada: cliente !== null,
        esAdmin: cliente?.rol === "ADMIN",
        cerrarSesion
    };
}