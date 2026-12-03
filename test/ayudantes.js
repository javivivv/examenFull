// Funciones de ayuda para probar componentes React con Jasmine, sin librerías extra.
import { act } from "react";
import { createRoot } from "react-dom/client";

// Le indica a React que está en un entorno de pruebas: así act() espera a que termine de renderizar
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

// Dibuja un componente en un <div> real del documento. Devuelve el contenedor y una función
// para desmontarlo al terminar la prueba (cada prueba parte con la página limpia).
export function montar(elemento) {
    const contenedor = document.createElement("div");
    document.body.appendChild(contenedor);
    const raiz = createRoot(contenedor);
    act(() => raiz.render(elemento));
    return {
        contenedor,
        desmontar() {
            act(() => raiz.unmount());
            contenedor.remove();
        }
    };
}

// Simula que el usuario escribe en un input o textarea.
// React escucha el evento "input"; el valor se asigna con el "setter" nativo para que React lo detecte.
export function escribir(campo, valor) {
    const prototipo = campo.tagName === "TEXTAREA" ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
    Object.getOwnPropertyDescriptor(prototipo, "value").set.call(campo, valor);
    act(() => campo.dispatchEvent(new Event("input", { bubbles: true })));
}

// Simula que el usuario elige una opción de un <select>
export function elegir(select, valor) {
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(select, valor);
    act(() => select.dispatchEvent(new Event("change", { bubbles: true })));
}

// Simula un clic
export function clic(elemento) {
    act(() => elemento.dispatchEvent(new MouseEvent("click", { bubbles: true })));
}

// Envía un formulario (como presionar el botón submit) y espera a que React termine,
// incluidas las tareas asíncronas que se disparen (ej: una llamada a la API simulada)
export async function enviar(formulario) {
    await act(async () => {
        formulario.requestSubmit();
    });
}

// Espera (como máximo ~1 segundo) a que se cumpla una condición. Útil tras llamadas asíncronas.
export async function esperarQue(condicion) {
    for (let intento = 0; intento < 50; intento++) {
        if (condicion()) return;
        await act(() => new Promise((resolver) => setTimeout(resolver, 20)));
    }
    throw new Error("La condición no se cumplió a tiempo");
}

// Respuesta falsa de fetch con el formato del API Gateway
export function respuestaJson(estado, cuerpo) {
    return Promise.resolve({ ok: estado < 400, status: estado, json: () => Promise.resolve(cuerpo) });
}
