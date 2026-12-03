import { Navigate, Route, Routes } from "react-router-dom";
import App from "./App.jsx";
import PaginaLogIn from "./PaginaLogIn.jsx";
import PaginaAdmin from "./paginas/PaginaAdmin.jsx";
import PaginaMisPedidos from "./paginas/PaginaMisPedidos.jsx";
import RutaProtegida from "./componentes/RutaProtegida.jsx";

// Mapa de pantallas de GameGo:
//
//   /             Tienda                      pública
//   /login        Iniciar sesión / registro   pública
//   /mis-pedidos  Historial de compras        requiere sesión (CLIENTE o ADMIN)
//   /admin        Panel de administración     requiere rol ADMIN
//   cualquier otra URL vuelve a la tienda
export default function Rutas() {
    return (
        <Routes>
            <Route path="/" element={<App />} />
            <Route path="/login" element={<PaginaLogIn />} />
            <Route
                path="/mis-pedidos"
                element={
                    <RutaProtegida>
                        <PaginaMisPedidos />
                    </RutaProtegida>
                }
            />
            <Route
                path="/admin"
                element={
                    <RutaProtegida rol="ADMIN">
                        <PaginaAdmin />
                    </RutaProtegida>
                }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
}