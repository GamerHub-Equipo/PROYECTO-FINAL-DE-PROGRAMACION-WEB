// auth.js - sirve para login.html y registro.html

// si ya inicio sesion no tiene sentido que vea el login
if (getToken()) {
    const u = getUsuario();
    window.location.href = u && u.rol === "admin" ? "admin.html" : "index.html";
}

const formLogin = document.getElementById("formLogin");
const formRegistro = document.getElementById("formRegistro");
const mensajeError = document.getElementById("mensajeError");

function mostrarError(texto) {
    mensajeError.textContent = texto;
    mensajeError.style.display = "block";
}

function emailValido(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// ---------- login ----------
if (formLogin) {
    formLogin.addEventListener("submit", async function (e) {
        e.preventDefault();
        mensajeError.style.display = "none";

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        if (email === "" || password === "") {
            mostrarError("Llena el correo y la contraseña");
            return;
        }
        if (!emailValido(email)) {
            mostrarError("El correo no es válido");
            return;
        }

        try {
            const data = await pedir("/auth/login", {
                method: "POST",
                body: { email, password },
            });

            // si el backend no manda el usuario lo saco del token
            let usuario = data.usuario || data.user;
            if (!usuario) {
                const datos = decodificarToken(data.token);
                usuario = {
                    nombre: datos.nombre || email,
                    email: email,
                    rol: datos.rol || "cliente",
                };
            }

            guardarSesion(data.token, usuario);
            window.location.href =
                usuario.rol === "admin" ? "admin.html" : "index.html";
        } catch (error) {
            mostrarError(error.message);
        }
    });
}

// ---------- registro ----------
if (formRegistro) {
    formRegistro.addEventListener("submit", async function (e) {
        e.preventDefault();
        mensajeError.style.display = "none";

        const nombre = document.getElementById("nombre").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const password2 = document.getElementById("password2").value;

        if (nombre === "" || email === "" || password === "") {
            mostrarError("Todos los campos son obligatorios");
            return;
        }
        if (nombre.length < 3) {
            mostrarError("El nombre debe tener al menos 3 letras");
            return;
        }
        if (!emailValido(email)) {
            mostrarError("El correo no es válido");
            return;
        }
        if (password.length < 6) {
            mostrarError("La contraseña debe tener mínimo 6 caracteres");
            return;
        }
        if (password !== password2) {
            mostrarError("Las contraseñas no coinciden");
            return;
        }

        try {
            await pedir("/auth/registro", {
                method: "POST",
                body: { nombre, email, password },
            });
            aviso("Cuenta creada, ahora inicia sesión");
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
        } catch (error) {
            // aqui sale el 409 si el correo ya existe
            mostrarError(error.message);
        }
    });
}
