const listaCarritoEl = document.getElementById("lista-carrito");
const totalCarritoEl = document.getElementById("total-carrito");
const resumenCarritoEl = document.getElementById("resumen-carrito");
const btnRealizarPedido = document.getElementById("btn-realizar-pedido");
const mensajeEl = document.getElementById("mensaje-carrito");

let mapaStock = {};

function obtenerCarrito() {
    try {
        const guardado = localStorage.getItem(CLAVE_CARRITO);
        const parsed = guardado ? JSON.parse(guardado) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        return [];
    }
}

function guardarCarrito(carrito) {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
    if (typeof dibujarNavbar === "function") {
        dibujarNavbar();
    }
}

// Consultar stock actual de los productos en la BD para limitar los botones + / -
async function cargarStockActual() {
    try {
        const productos = await pedir("/productos");
        if (Array.isArray(productos)) {
            productos.forEach((p) => {
                mapaStock[p._id] = p.stock;
            });
        }
    } catch (error) {
        // Si falla, el backend igual validará el stock al hacer POST /pedidos
    }
    renderizarCarrito();
}

function renderizarCarrito() {
    const carrito = obtenerCarrito();
    listaCarritoEl.innerHTML = "";

    if (carrito.length === 0) {
        listaCarritoEl.innerHTML =
            '<p>Tu carrito está vacío. Ve al <a href="index.html">catálogo</a> para agregar productos.</p>';
        resumenCarritoEl.style.display = "none";
        return;
    }

    resumenCarritoEl.style.display = "flex";
    let total = 0;

    carrito.forEach((item, index) => {
        const subtotal = item.precio * item.cantidad;
        total += subtotal;

        const stockDisponible = mapaStock[item.productoId];
        const maxAttr =
            typeof stockDisponible === "number"
                ? `max="${stockDisponible}"`
                : "";

        const srcImagen =
            item.imagen && item.imagen.startsWith("http")
                ? item.imagen
                : `${API_URL}/${(item.imagen || "").replace(/^\//, "")}`;

        const fila = document.createElement("div");
        fila.className = "item-carrito";
        fila.innerHTML = `
      <img src="${srcImagen}" alt="${escapar(item.nombre)}" class="item-img" />
      <div class="item-info">
        <h3>${escapar(item.nombre)}</h3>
        <p>Precio unitario: ${formatearPrecio(item.precio)}</p>
        <p>Subtotal: ${formatearPrecio(subtotal)}</p>
      </div>
      <div class="item-controles">
        <button type="button" onclick="cambiarCantidad(${index}, -1)">-</button>
        <input
          type="number"
          min="1"
          ${maxAttr}
          value="${item.cantidad}"
          onchange="actualizarCantidadDirecta(${index}, this.value)"
        />
        <button type="button" onclick="cambiarCantidad(${index}, 1)">+</button>
        <button type="button" class="btn-eliminar" onclick="eliminarItem(${index})">Quitar</button>
      </div>
    `;

        const imgEl = fila.querySelector("img");
        if (imgEl && typeof asignarImagenRespaldo === "function") {
            asignarImagenRespaldo(imgEl, item);
        }

        listaCarritoEl.appendChild(fila);
    });

    totalCarritoEl.textContent = formatearPrecio(total);
}

function cambiarCantidad(index, delta) {
    const carrito = obtenerCarrito();
    const item = carrito[index];
    if (!item) return;

    const nuevaCantidad = item.cantidad + delta;
    if (nuevaCantidad < 1) return;

    const stockMax = mapaStock[item.productoId];
    if (typeof stockMax === "number" && nuevaCantidad > stockMax) {
        aviso(`Stock máximo disponible: ${stockMax}`, "error");
        return;
    }

    item.cantidad = nuevaCantidad;
    guardarCarrito(carrito);
    renderizarCarrito();
}

function actualizarCantidadDirecta(index, valor) {
    const carrito = obtenerCarrito();
    const item = carrito[index];
    if (!item) return;

    const num = parseInt(valor, 10);
    const stockMax = mapaStock[item.productoId];

    if (isNaN(num) || num < 1) {
        item.cantidad = 1;
    } else if (typeof stockMax === "number" && num > stockMax) {
        aviso(`Stock máximo disponible: ${stockMax}`, "error");
        item.cantidad = stockMax;
    } else {
        item.cantidad = num;
    }

    guardarCarrito(carrito);
    renderizarCarrito();
}

function eliminarItem(index) {
    const carrito = obtenerCarrito();
    carrito.splice(index, 1);
    guardarCarrito(carrito);
    renderizarCarrito();
    aviso("Producto eliminado del carrito");
}

// Enviar pedido al backend (POST /pedidos)
btnRealizarPedido.addEventListener("click", async () => {
    const usuario = getUsuario();
    if (!getToken() || !usuario) {
        aviso("Debes iniciar sesión para realizar un pedido", "error");
        setTimeout(() => {
            window.location.href = "login.html";
        }, 1000);
        return;
    }

    if (usuario.rol !== "cliente") {
        aviso("Solo los clientes pueden realizar pedidos", "error");
        return;
    }

    const carrito = obtenerCarrito();
    if (carrito.length === 0) return;

    // Mapear productoId (de sesion.js) a producto (que espera el backend)
    const payload = {
        items: carrito.map((item) => ({
            producto: item.productoId,
            cantidad: item.cantidad,
        })),
    };

    btnRealizarPedido.disabled = true;
    mensajeEl.style.display = "none";

    try {
        await pedir("/pedidos", {
            method: "POST",
            body: payload,
        });

        localStorage.removeItem(CLAVE_CARRITO);
        if (typeof dibujarNavbar === "function") dibujarNavbar();

        aviso("¡Pedido realizado con éxito!");
        setTimeout(() => {
            window.location.href = "mis-pedidos.html";
        }, 1200);
    } catch (error) {
        mensajeEl.textContent = error.message;
        mensajeEl.className = "alerta alerta-error";
        mensajeEl.style.display = "block";
        btnRealizarPedido.disabled = false;
    }
});

cargarStockActual();
