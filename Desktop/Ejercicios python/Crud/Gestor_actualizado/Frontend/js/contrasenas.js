montarLayout("contrasenas", "Módulo de contraseñas",
    "Las claves se guardan cifradas en la base de datos y aquí se muestran legibles");


let baul = [];                 
let usuarios = [];           
let visibles = new Set();      
let editandoId = null;         


const $ = (id) => document.getElementById(id);
const dlg = $("dlgBaul");
const form = $("formBaul");

$("icoBuscar").innerHTML = icono("search");
$("btnNuevo").innerHTML = `${icono("plus")} Nueva contraseña`;
$("verClave").innerHTML = icono("eye");


async function cargar() {
    try {
        const [u, b] = await Promise.all([api.listarUsuarios(), api.listarBaul()]);
        usuarios = u.usuarios;
        baul = b.baul;
        llenarSelects();
        pintar();
    } catch (e) {
        toast(e.message, "error");
        $("filas").innerHTML = `<tr><td colspan="6" class="vacio">${esc(e.message)}</td></tr>`;
    }
}

function llenarSelects() {
    const filtroActual = $("filtroUsuario").value;
    const opciones = usuarios.map((u) =>
        `<option value="${u.id_usuario}">${esc(u.nombre)}</option>`
    ).join("");

    $("filtroUsuario").innerHTML = `<option value="">Todos los propietarios</option>${opciones}`;
    $("filtroUsuario").value = filtroActual || new URLSearchParams(location.search).get("usuario") || "";
    $("id_usuario").innerHTML = `<option value="">Selecciona un usuario...</option>${opciones}`;
}

function pintar() {
    const texto = $("buscar").value.trim().toLowerCase();
    const dueno = $("filtroUsuario").value;

    const lista = baul.filter((r) =>
        (!dueno || String(r.id_usuario) === dueno) &&
        (!texto || r.Plataforma.toLowerCase().includes(texto) ||
            r.usuario.toLowerCase().includes(texto))
    );

    if (!lista.length) {
        $("filas").innerHTML = `<tr><td colspan="6" class="vacio">No hay contraseñas para mostrar.</td></tr>`;
        return;
    }

    $("filas").innerHTML = lista.map((r) => {
        const verla = visibles.has(r.id_baul);
        const clave = r.clave === null ? "(no legible)" : verla ? esc(r.clave) : "••••••••";

        return `<tr data-id="${r.id_baul}">
            <td>${r.id_baul}</td>
            <td><strong>${esc(r.Plataforma)}</strong></td>
            <td>${esc(r.usuario)}</td>
            <td><span class="clave">${clave}
                <button class="btn-icono" data-accion="ver" title="${verla ? "Ocultar" : "Ver"} clave">${icono(verla ? "eyeOff" : "eye", 16)}</button>
                <button class="btn-icono" data-accion="copiar" title="Copiar clave">${icono("copy", 16)}</button></span></td>
            <td><span class="etiqueta">${esc(r.propietario)}</span></td>
            <td class="acciones">
                <button class="btn-icono" data-accion="editar" title="Editar">${icono("edit")}</button>
                <button class="btn-icono rojo" data-accion="eliminar" title="Eliminar">${icono("trash")}</button>
            </td>
        </tr>`;
    }).join("");
}

$("filas").addEventListener("click", async (e) => {
    const boton = e.target.closest("[data-accion]");
    if (!boton) return;

    const id = Number(boton.closest("tr").dataset.id);
    const registro = baul.find((r) => r.id_baul === id);


    switch (boton.dataset.accion) {
        case "ver":
            visibles.has(id) ? visibles.delete(id) : visibles.add(id);
            pintar();
            break;

        case "copiar":
            try {
                await navigator.clipboard.writeText(registro.clave ?? "");
                toast("Clave copiada al portapapeles");
            } catch {
                toast("No se pudo copiar", "error");
            }
            break;

        case "editar":
            abrirFormulario(id);
            break;

        case "eliminar":
            if (await confirmar("Eliminar contraseña", `¿Eliminar la clave de ${registro.Plataforma} (${registro.usuario})?`)) {
                try {
                    await api.eliminarBaul(id);
                    toast("Registro eliminado");
                    cargar();
                } catch (err) {
                    toast(err.message, "error");
                }
            }
            break;
    }
});

async function abrirFormulario(id = null) {
    editandoId = id;
    form.reset();
    limpiarErrores(form);
    $("clave").type = "password";
    $("tituloForm").textContent = id ? "Editar contraseña" : "Nueva contraseña";

    const filtro = $("filtroUsuario").value;

    if (id) {
        try {
            const { baul: r } = await api.obtenerBaul(id);    
            $("id_usuario").value = r.id_usuario;
            $("plataforma").value = r.Plataforma;
            $("usuario").value = r.usuario;
            $("clave").value = r.clave ?? "";
        } catch (e) {
            return toast(e.message, "error");
        }
    } else if (filtro) {
        $("id_usuario").value = filtro;                     
    }

    dlg.showModal();
}

$("btnNuevo").addEventListener("click", () => abrirFormulario());
$("btnCancelar").addEventListener("click", () => dlg.close());

$("verClave").addEventListener("click", () => {
    const oculto = $("clave").type === "password";
    $("clave").type = oculto ? "text" : "password";
    $("verClave").innerHTML = icono(oculto ? "eyeOff" : "eye");
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const datos = {
        id_usuario: Number($("id_usuario").value) || null,
        plataforma: $("plataforma").value.trim(),
        usuario: $("usuario").value.trim(),
        clave: $("clave").value,
    };

    const { valido, errores } = validarBaul(datos);            
    if (!valido) return mostrarErrores(form, errores);

    $("btnGuardar").disabled = true;

    try {
        editandoId ? await api.actualizarBaul(editandoId, datos) : await api.crearBaul(datos);
        dlg.close();
        toast(editandoId ? "Registro actualizado" : "Registro agregado");
        cargar();
    } catch (err) {
        err.errores && Object.keys(err.errores).length
            ? mostrarErrores(form, err.errores)
            : toast(err.message, "error");
    } finally {
        $("btnGuardar").disabled = false;
    }
});

$("buscar").addEventListener("input", pintar);
$("filtroUsuario").addEventListener("change", pintar);
cargar();

