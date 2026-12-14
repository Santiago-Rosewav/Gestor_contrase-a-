
function montarLayout(activo, titulo, subtitulo) {
    const enlaces = [
        { id: "inicio", href: "index.html", texto: "Inicio", icono: "home" },
        { id: "contrasenas", href: "contrasenas.html", texto: "Contraseñas", icono: "key" },
        { id: "usuarios", href: "usuarios.html", texto: "Usuarios", icono: "users" },
    ];

    document.getElementById("sidebar").innerHTML = `
        <div class="marca">
            <img src="imagenes/logosena.png" alt="Logo del SENA">
            <div><strong>Semillero Sistemas y Agroambiental</strong><span>CAIC - SENA</span></div>
        </div>
        <nav class="nav">
            ${enlaces.map((e) => `<a href="${e.href}" class="${e.id === activo ? "activo" : ""}">${icono(e.icono)}
                ${e.texto}</a>`).join("")}
        </nav>
        <div class="pie-lateral">Gestor de contraseñas v2<br>Tecnólogo en ADSO</div>`;

    document.getElementById("topbar").innerHTML = `
        <button class="btn-icono btn-menu" id="btnMenu" aria-label="Abrir menú">${icono("menu", 22)}</button>
        <div><h1>${titulo}</h1><p>${subtitulo}</p></div>`;

    document.getElementById("btnMenu").addEventListener("click", () =>
        document.getElementById("sidebar").classList.toggle("abierto"));
}
