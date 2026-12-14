
function esc(texto) {
    return String(texto ?? "").replace(/[&<>"']/g, (c) => (
        { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]
    ));
}

function toast(mensaje, tipo = "ok") {
    let caja = document.getElementById("toasts");

    if (!caja) {
        caja = document.createElement("div");
        caja.id = "toasts";
        caja.className = "toasts";
        document.body.appendChild(caja);
    }

    const t = document.createElement("div");
    t.className = `toast ${tipo === "error" ? "error" : ""}`;
    t.textContent = mensaje;
    caja.appendChild(t);

    setTimeout(() => t.remove(), 3800);
}

function confirmar(titulo, mensaje) {
    return new Promise((resolver) => {
        const dlg = document.createElement("dialog");

        dlg.innerHTML = `<div class="dlg"><h2>${esc(titulo)}</h2><p>${esc(mensaje)}</p>
            <div class="dlg-pie">
                <button class="btn btn-borde" data-r="no">Cancelar</button>
                <button class="btn btn-peligro" data-r="si">Eliminar</button>
            </div></div>`;

        dlg.addEventListener("click", (e) => {
            const r = e.target.closest("[data-r]")?.dataset.r;
            if (r) {
                dlg.close();
                resolver(r === "si");
            }
        });

        dlg.addEventListener("cancel", () => resolver(false));
        dlg.addEventListener("close", () => dlg.remove());

        document.body.appendChild(dlg);
        dlg.showModal();
    });
}


function mostrarErrores(contenedor, errores) {
    limpiarErrores(contenedor);

    Object.entries(errores).forEach(([campo, msg]) => {
        const span = contenedor.querySelector(`[data-error="${campo}"]`);

        if (span) {
            span.textContent = msg;
            span.closest(".campo")?.classList.add("con-error");
        }
    });
}

function limpiarErrores(contenedor) {
    contenedor.querySelectorAll("[data-error]").forEach((s) => (s.textContent = ""));
    contenedor.querySelectorAll(".con-error").forEach((c) => c.classList.remove("con-error"));
}
