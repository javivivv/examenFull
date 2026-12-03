import { MemoryRouter, Route, Routes } from "react-router-dom";
import RutaProtegida from "../src/componentes/RutaProtegida.jsx";
import { iniciarSesion } from "../src/utils/sesion.js";
import { montar } from "./ayudantes.js";

function sesionCon(rol) {
    iniciarSesion({
        cliente: { id: 1, nombre: "Usuario", email: "usuario@gmail.com", rol },
        accessToken: "a",
        refreshToken: "r"
    });
}

// Simula la app: se entra directo a /admin y se ve a qué pantalla termina llegando
const app = () => (
    <MemoryRouter initialEntries={["/admin"]}>
        <Routes>
            <Route path="/login" element={<p id="pantalla">Pantalla de login</p>} />
            <Route path="/admin" element={<RutaProtegida rol="ADMIN"><p id="pantalla">Panel secreto</p></RutaProtegida>} />
        </Routes>
    </MemoryRouter>
);

describe("Componente RutaProtegida", function () {
    let vista;
    afterEach(() => {
        vista.desmontar();
        localStorage.clear();
    });

    it("sin sesión redirige a /login", function () {
        vista = montar(app());
        expect(vista.contenedor.querySelector("#pantalla").textContent).toBe("Pantalla de login");
    });

    it("un CLIENTE que entra a /admin ve 'Acceso denegado'", function () {
        sesionCon("CLIENTE");
        vista = montar(app());
        expect(vista.contenedor.textContent).toContain("Acceso denegado");
        expect(vista.contenedor.textContent).not.toContain("Panel secreto");
    });

    it("un ADMIN ve la pantalla protegida", function () {
        sesionCon("ADMIN");
        vista = montar(app());
        expect(vista.contenedor.querySelector("#pantalla").textContent).toBe("Panel secreto");
    });
});
