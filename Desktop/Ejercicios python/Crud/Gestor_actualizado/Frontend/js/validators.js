const REGEX_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const REGEX_NOMBRE = /^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' .-]+$/;


function limpiar(valor) {
    return String(valor ?? "").trim();
}

function validarBaul({ id_usuario, plataforma, usuario, clave }) {
    const errores = {};
    const p = limpiar(plataforma);
    const u = limpiar(usuario);
    const c = String(clave ?? "");

    if (!id_usuario) errores.id_usuario = "Selecciona el usuario propietario.";

    if (!p) errores.plataforma = "La plataforma es obligatoria.";
    else if (p.length < 2 || p.length > 80)
        errores.plataforma = "Debe tener entre 2 y 80 caracteres.";

    if (!u) errores.usuario = "El usuario es obligatorio.";
    else if (u.length > 80) errores.usuario = "No puede superar 80 caracteres.";

    if (!c) errores.clave = "La clave es obligatoria.";
    else if (c.length > 64) errores.clave = "No puede superar 64 caracteres.";

    return { valido: Object.keys(errores).length === 0, errores };
}

function validarUsuario({ nombre, correo, clave, confirmar }) {
    const errores = {};
    const n = limpiar(nombre);
    const e = limpiar(correo);
    const c = String(clave ?? "");

    if (!n) errores.nombre = "El nombre es obligatorio.";
    else if (n.length < 3 || n.length > 80)
        errores.nombre = "Debe tener entre 3 y 80 caracteres.";
    else if (!REGEX_NOMBRE.test(n))
        errores.nombre = "Solo se permiten letras y espacios.";

    if (!e) errores.correo = "El correo es obligatorio.";
    else if (e.length > 100 || !REGEX_CORREO.test(e))
        errores.correo = "El correo no tiene un formato válido.";

    if (!c) errores.clave = "La clave es obligatoria.";
    else if (c.length < 8 || c.length > 64)
        errores.clave = "Debe tener entre 8 y 64 caracteres.";
    else if (!/[a-z]/.test(c) || !/[A-Z]/.test(c) || !/\d/.test(c))
        errores.clave = "Debe incluir mayúscula, minúscula y número.";

    if (confirmar !== undefined && c !== String(confirmar ?? ""))
        errores.confirmar = "Las claves no coinciden.";

    return { valido: Object.keys(errores).length === 0, errores };
}

function fortalezaClave(clave) {
    const c = String(clave ?? "");
    let puntos = 0;

    if (c.length >= 8) puntos++;
    if (/[a-z]/.test(c) && /[A-Z]/.test(c)) puntos++;
    if (/\d/.test(c)) puntos++;
    if (/[^A-Za-z0-9]/.test(c)) puntos++;

    const etiquetas = ["Muy débil", "Débil", "Aceptable", "Buena", "Fuerte"];

    return { nivel: c ? puntos : 0, etiqueta: c ? etiquetas[puntos] : "" };
}
