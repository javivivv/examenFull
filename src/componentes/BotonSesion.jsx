import { Link } from "react-router-dom";

// Muestra "Cerrar sesión" si hay sesión iniciada, o "Iniciar sesión" si no.
// <Link> cambia de pantalla sin recargar la página (antes se usaba window.location con logIn.html).
export default function BotonSesion({ sesionIniciada, onCerrarSesion }) {
    if (sesionIniciada) {
        return (
            <button id="btn-logout" type="button" className="btn btn-outline-light btn-sm" onClick={onCerrarSesion}>
                Cerrar sesión
            </button>
        );
    }

    return (
        <Link id="btn-login" to="/login" className="btn btn-outline-light btn-sm">
            Iniciar sesión
        </Link>
    );
}