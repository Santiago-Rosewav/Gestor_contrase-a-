montarLayout("usuarios", "Módulo de usuarios", "Registra usuarios y consulta cuántas claves guarda cada uno");

const $ = (id) => document.getElementById(id);
const form = $("formUsuario");

$("btnRegistrar").innerHTML = `${icono("userPlus")} Registrar usuario`;


async function cargar() {
    try {
        const { usuarios } = await api.listarUsuarios();

        $("filas").innerHTML = usuarios.length ? usuarios.map((u) => `<tr>
            <td>${u.id_usuario}</td>
            <td><strong>${esc(u.nombre)}</strong></td>
            <td>${esc(u.correo)}</td>
            <td>${esc(u.fecha_registro)}</td>
            <td><a class="etiqueta" href="contrasenas.html?usuario=${u.id_usuario}" title="Ver sus claves">${u.total_claves} ${u.total_claves === 1 ? "clave" : "claves"}</a></td>
        </tr>`).join("") : `<tr><td colspan="5" class="vacio">Aún no hay usuarios.</td></tr>`;
    } catch (e) {
        toast(e.message, "error");
        $("filas").innerHTML = `<tr><td colspan="5" class="vacio">${esc(e.message)}</td></tr>`;
    }
}

$("clave").addEventListener("input", () => {
    const { nivel, etiqueta } = fortalezaClave($("clave").value);
    $("fortaleza").className = `fortaleza n${nivel}`;
    $("textoFortaleza").textContent = etiqueta
        ? `Fortaleza: ${etiqueta}`
        : "Mínimo 8 caracteres con mayúscula, minúscula y número.";
});

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const datos = {
        nombre: $("nombre").value.trim(),
        correo: $("correo").value.trim().toLowerCase(),
        clave: $("clave").value,
        confirmar: $("confirmar").value,
    };

    const { valido, errores } = validarUsuario(datos);         
    if (!valido) return mostrarErrores(form, errores);

    $("btnRegistrar").disabled = true;

    try {
        await api.registrarUsuario({
            nombre: datos.nombre,
            correo: datos.correo,
            clave: datos.clave
        });

        toast("Usuario registrado correctamente");
        form.reset();
        limpiarErrores(form);
        $("clave").dispatchEvent(new Event("input"));
        cargar();
    } catch (err) {
        err.errores && Object.keys(err.errores).length
            ? mostrarErrores(form, err.errores)
            : toast(err.message, "error");
    } finally {
        $("btnRegistrar").disabled = false;
    }
});

cargar();
