import { Link, useNavigate } from "react-router-dom";
import Cabecera from "./Cabecera.jsx";
import PieDePagina from "./PieDePagina.jsx";
import BotonSesion from "./BotonSesion.jsx";
import { useSesion } from "../hooks/useSesion.js";

// Estructura común de las pantallas secundarias (login, mis pedidos, administración):
// cabecera roja, una barra sencilla para volver a la tienda, el contenido y el pie de página.
export default function LayoutPagina({ titulo, ancho = "col-12", children }) {
    const { sesionIniciada, cliente } = useSesion();
    const navegar = useNavigate();

    // No se cierra la sesión aquí: si se hiciera, la pantalla protegida (ej: Mis pedidos) notaría
    // que ya no hay sesión y mandaría al usuario a /login. En cambio, se vuelve a la tienda con
    // el aviso "cerrarSesion" y la tienda la cierra al llegar (ver App.jsx).
    function salir() {
        navegar("/", { state: { cerrarSesion: true } });
    }

    return (
        <>
            <Cabecera />
            <nav className="menu navbar" data-bs-theme="dark" aria-label="Navegación secundaria">
                <div className="container">
                    <Link to="/" className="navbar-brand fw-bold">GameGo</Link>
                    <div className="d-flex align-items-center gap-2">
                        {sesionIniciada && (
                            <span className="text-white-50 small d-none d-sm-inline">
                                {cliente.nombre} ({cliente.rol === "ADMIN" ? "Administrador" : "Cliente"})
                            </span>
                        )}
                        <Link to="/" className="btn btn-outline-light btn-sm">Volver a la tienda</Link>
                        <BotonSesion sesionIniciada={sesionIniciada} onCerrarSesion={salir} />
                    </div>
                </div>
            </nav>
            <main className="container py-5 flex-grow-1">
                <div className="row justify-content-center">
                    <div className={ancho}>
                        {titulo && <h2 className="tituloSeccion">{titulo}</h2>}
                        {children}
                    </div>
                </div>
            </main>
            <PieDePagina />
        </>
    );
}