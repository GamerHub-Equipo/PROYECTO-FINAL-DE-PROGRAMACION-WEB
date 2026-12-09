// sesion.js
// aqui esta todo lo del token y la sesion, lo usan todas las paginas

// si el backend corre en otro puerto cambien esto
const API_URL = "http://localhost:3000";
const CLAVE_CARRITO = "carrito";
const formatoPrecioRD = new Intl.NumberFormat("es-DO", {
    style: "currency",
    currency: "DOP",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
});

function formatearPrecio(precio) {
    return formatoPrecioRD.format(precio);
}

function asignarImagenRespaldo(imagen, producto) {
    const imagenesConsolas = {
        "PlayStation 5 Slim": "/uploads/playstation-5-slim.svg",
        "PlayStation 5 Pro": "/uploads/playstation-5-pro.svg",
        "Xbox Series X": "/uploads/xbox-series-x.svg",
        "Xbox Series S": "/uploads/xbox-series-s.svg",
        "Nintendo Switch OLED": "/uploads/nintendo-switch-oled.svg",
    };

    const svgFallback =
        "data:image/svg+xml;utf8," +
        encodeURIComponent("/uploads/producto-placeholder.svg");

    imagen.addEventListener(
        "error",
        () => {
            const rutaConsola = imagenesConsolas[producto.nombre];
            if (rutaConsola && !imagen.src.endsWith(rutaConsola)) {
                imagen.src = API_URL + rutaConsola;
            } else {
                imagen.src = svgFallback;
            }
        },
        { once: true },
    );
}
function getToken() {
    return localStorage.getItem("token");
}

function getUsuario() {
    const guardado = localStorage.getItem("usuario");
    if (!guardado) return null;
    try {
        return JSON.parse(guardado);
    } catch (error) {
        return null;
    }
}

function guardarSesion(token, usuario) {
    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuario));
}

function cerrarSesion() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    window.location.href = "login.html";
}

// el token tiene 3 partes separadas por punto, la del medio trae los datos
// (por si el backend no manda el usuario en el login)
function decodificarToken(token) {
    try {
        const medio = token.split(".")[1];
        return JSON.parse(atob(medio.replace(/-/g, "+").replace(/_/g, "/")));
    } catch (error) {
        return {};
    }
}

// para proteger una pagina. Se llama al inicio del js de la pagina:
//   protegerPagina();          -> cualquiera con sesion
//   protegerPagina('admin');   -> solo admin
// OJO: esto solo cambia lo que se ve, la seguridad real esta en el backend
function protegerPagina(rolNecesario) {
    const usuario = getUsuario();
    if (!getToken() || !usuario) {
        window.location.href = "login.html";
        return false;
    }
    if (rolNecesario && usuario.rol !== rolNecesario) {
        window.location.href = "index.html";
        return false;
    }
    return true;
}

// esta funcion la uso para todas las peticiones, asi no repito el token
async function pedir(ruta, opciones = {}) {
    const headers = {};
    const token = getToken();
    if (token) {
        headers["Authorization"] = "Bearer " + token;
    }

    let body = opciones.body;
    // si es FormData (fotos) no se pone Content-Type, el navegador lo pone solo
    if (body && !(body instanceof FormData)) {
        headers["Content-Type"] = "application/json";
        body = JSON.stringify(body);
    }

    const respuesta = await fetch(API_URL + ruta, {
        method: opciones.method || "GET",
        headers: headers,
        body: body,
    });

    let data = null;
    try {
        data = await respuesta.json();
    } catch (error) {
        // si no vino json no pasa nada
    }

    if (!respuesta.ok) {
        // token vencido o malo: toca iniciar sesion otra vez
        if (respuesta.status === 401 && token) {
            cerrarSesion();
        }
        const mensaje = data && (data.mensaje || data.message || data.error);
        throw new Error(mensaje || "Error " + respuesta.status);
    }
    return data;
}

// por si alguien escribe html en un nombre
function escapar(texto) {
    const div = document.createElement("div");
    div.textContent = texto;
    return div.innerHTML.replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

// mensajito que sale arriba y se quita solo
function aviso(texto, tipo) {
    const div = document.createElement("div");
    div.className = "aviso " + (tipo || "ok");
    div.textContent = texto;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 2500);
}

function agregarProductoAlCarrito(producto) {
    if (
        !producto ||
        !producto._id ||
        !Number.isInteger(producto.stock) ||
        producto.stock < 1
    ) {
        aviso(
            "Este producto no está disponible para agregar al carrito",
            "error",
        );
        return false;
    }

    let carrito;
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO);
        carrito = guardado ? JSON.parse(guardado) : [];
        if (!Array.isArray(carrito)) {
            throw new TypeError(
                "El contenido guardado del carrito no es una lista",
            );
        }
    } catch (error) {
        console.error("No se pudo leer el carrito existente:", error);
        aviso(
            "No se pudo leer el carrito guardado. No se modificó para proteger tus datos.",
            "error",
        );
        return false;
    }

    const existente = carrito.find(
        (item) => item && item.productoId === producto._id,
    );
    if (existente) {
        if (!Number.isInteger(existente.cantidad) || existente.cantidad < 1) {
            aviso(
                "La cantidad guardada de este producto no es válida",
                "error",
            );
            return false;
        }
        if (existente.cantidad >= producto.stock) {
            aviso("No hay más unidades disponibles de este producto", "error");
            return false;
        }
        existente.cantidad += 1;
    } else {
        carrito.push({
            productoId: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1,
        });
    }

    try {
        localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    } catch (error) {
        console.error("No se pudo guardar el carrito:", error);
        aviso("No se pudo guardar el producto en el carrito", "error");
        return false;
    }

    dibujarNavbar();
    aviso("Producto agregado al carrito");
    return true;
}
