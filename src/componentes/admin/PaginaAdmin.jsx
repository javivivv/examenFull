import Tab from "react-bootstrap/Tab";
import Tabs from "react-bootstrap/Tabs";
import LayoutPagina from "../componentes/LayoutPagina.jsx";
import AdminClientes from "../componentes/admin/AdminClientes.jsx";
import AdminPedidos from "../componentes/admin/AdminPedidos.jsx";
import AdminProductos from "../componentes/admin/AdminProductos.jsx";

// Pantalla /admin (solo rol ADMIN, ver Rutas.jsx).
// mountOnEnter: cada pestaña carga sus datos recién cuando se abre por primera vez.
export default function PaginaAdmin() {
    return (
        <LayoutPagina titulo="Panel de administración">
            <Tabs defaultActiveKey="productos" id="pestanasAdmin" className="mb-4" mountOnEnter>
                <Tab eventKey="productos" title="Productos">
                    <AdminProductos />
                </Tab>
                <Tab eventKey="pedidos" title="Pedidos">
                    <AdminPedidos />
                </Tab>
                <Tab eventKey="clientes" title="Clientes">
                    <AdminClientes />
                </Tab>
            </Tabs>
        </LayoutPagina>
    );
}