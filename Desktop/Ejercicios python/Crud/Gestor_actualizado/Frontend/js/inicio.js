montarLayout("inicio", "Gestor de contraseñas", "Elige el módulo con el que quieres trabajar");

document.getElementById("icoClaves").innerHTML = icono("key", 26);
document.getElementById("icoUsuarios").innerHTML = icono("users", 26);

Promise.all([api.listarBaul(), api.listarUsuarios()])
    .then(([b, u]) => {
        document.getElementById("totalClaves").textContent = b.baul.length;
        document.getElementById("totalUsuarios").textContent = u.usuarios.length;
    })
    .catch((e) => toast(e.message, "error"));
