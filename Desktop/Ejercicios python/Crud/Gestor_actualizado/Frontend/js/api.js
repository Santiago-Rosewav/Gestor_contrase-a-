class ApiError extends Error {
    constructor(mensaje, estado = 0, errores = {}) {
        super(mensaje);
        this.estado = estado;
        this.errores = errores;
    }
}

async function peticion(ruta, opciones = {}) {
    let respuesta;

    try {
        respuesta = await fetch(`${API_URL}${ruta}`, {
            headers: { "Content-Type": "application/json" },
            ...opciones,
        });
    } catch {
        throw new ApiError("No se pudo conectar con el servidor. ¿Está encendido el backend?");
    }

    const cuerpo = await respuesta.json().catch(() => ({}));

    if (!respuesta.ok) {
        throw new ApiError(
            cuerpo.mensaje || `Error ${respuesta.status}`,
            respuesta.status,
            cuerpo.errores || {}
        );
    }

    return cuerpo;
}

const enviar = (metodo, datos) => ({
    method: metodo,
    body: JSON.stringify(datos)
});

const api = {
    // --- Módulo de contraseñas ---
    listarBaul: (idUsuario) =>
        peticion(idUsuario ? `/?id_usuario=${idUsuario}` : "/"),

    obtenerBaul: (id) =>
        peticion(`/consulta_individual/${id}`),

    crearBaul: (datos) =>
        peticion("/registro/", enviar("POST", datos)),

    actualizarBaul: (id, datos) =>
        peticion(`/actualizar/${id}`, enviar("PUT", datos)),

    eliminarBaul: (id) =>
        peticion(`/eliminar/${id}`, { method: "DELETE" }),

    // --- Módulo de usuarios ---
    listarUsuarios: () =>
        peticion("/usuarios"),

    registrarUsuario: (datos) =>
        peticion("/usuarios/registro", enviar("POST", datos)),
};
