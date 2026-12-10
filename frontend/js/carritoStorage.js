const CARRITO_KEY = "carrito_tienda";

// Obtener el carrito actual desde localStorage
function obtenerCarrito() {
    try {
        const data = localStorage.getItem(CARRITO_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Error leyendo localStorage:", error);
        return [];
    }
}

// Guardar el arreglo actualizado en localStorage
function guardarCarrito(carrito) {
    localStorage.setItem(CARRITO_KEY, JSON.stringify(carrito));
}

// Función que usará Alexander en el catálogo y detalle
function agregarAlCarrito(producto) {
    const carrito = obtenerCarrito();
    const indice = carrito.findIndex((item) => item._id === producto._id);

    if (indice !== -1) {
        // Validar no pasar el stock disponible
        if (carrito[indice].cantidad + 1 > producto.stock) {
            alert(
                `No hay más stock disponible de "${producto.nombre}" (Máx: ${producto.stock}).`,
            );
            return;
        }
        carrito[indice].cantidad += 1;
    } else {
        if (producto.stock < 1) {
            alert("Este producto está agotado.");
            return;
        }
        carrito.push({
            _id: producto._id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            stock: producto.stock,
            cantidad: 1,
        });
    }

    guardarCarrito(carrito);
    alert(`"${producto.nombre}" agregado al carrito.`);
}

function vaciarCarrito() {
    localStorage.removeItem(CARRITO_KEY);
}
