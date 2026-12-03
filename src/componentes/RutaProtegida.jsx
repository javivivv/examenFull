import { Link, Navigate, useLocation } from "react-router-dom";
import LayoutPagina from "./LayoutPagina.jsx";
import { useSesion } from "../hooks/useSesion.js";

// Envuelve una pantalla que exige sesión (y opcionalmente un rol).
//
//  - Sin sesión: redirige a /login y recuerda a dónde quería ir el usuario (state.desde),
//    para volver ahí después de iniciar sesión.
//  - Con sesión pero sin el rol pedido: muestra "Acceso denegado" (equivale al 403 del backend).
//  - Con sesión y rol correcto: muestra la pantalla.
//
// Importante: esto es comodidad para el usuario, NO la seguridad real. Aunque alguien
// lograra ver la pantalla, el API Gateway rechaza sus peticiones si su token no tiene el rol.
export default function RutaProtegida({ rol, children }) {
    const { sesionIniciada, cliente } = useSesion();
    const location = useLocation();

    if (!sesionIniciada) {
        return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
    }

    if (rol && cliente.rol !== rol) {
        return (
            <LayoutPagina titulo="Acceso denegado">
                <div className="alert alert-danger" role="alert">
                    Tu cuenta ({cliente.email}) no tiene permiso para ver esta página.
                </div>
                <Link to="/" className="btn btn-gamego">Volver a la tienda</Link>
            </LayoutPagina>
        );
    }

    return children;
}