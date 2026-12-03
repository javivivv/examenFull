import { useLocation, useNavigate } from "react-router-dom";
import FormularioLogIn from "./componentes/FormularioLogIn.jsx";
import LayoutPagina from "./componentes/LayoutPagina.jsx";

// Pantalla /login.
// Si el usuario llegó aquí porque intentó entrar a una página protegida (ej: /admin),
// RutaProtegida dejó esa dirección en location.state.desde y se vuelve ahí al iniciar sesión.
export default function PaginaLogIn() {
    const navegar = useNavigate();
    const location = useLocation();
    const destino = location.state?.desde ?? "/";

    return (
        <LayoutPagina titulo="Iniciar sesión" ancho="col-12 col-md-8 col-lg-5">
            <section id="logIn">
                {location.state?.desde && (
                    <div className="alert alert-info" role="status">
                        Inicia sesión para continuar.
                    </div>
                )}
                <FormularioLogIn onSesionIniciada={() => navegar(destino, { replace: true })} />
            </section>
        </LayoutPagina>
    );
}