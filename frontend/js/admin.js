// admin.js
// panel de administración: productos y pedidos

// solo el admin puede entrar a esta página
const esAdmin = protegerPagina("admin");

const ESTADOS = ["pendiente", "enviado", "entregado"];

let productos = [];
let pedidos = [];
let idEditando = null; // id del producto que se está editando

// ---------- referencias al HTML ----------
const form = document.getElementById("formProducto");
const tituloForm = document.getElementById("tituloForm");
const errorProducto = document.getElementById("errorProducto");
const btnGuardar = document.getElementById("btnGuardar");
const btnCancelar = document.getElementById("btnCancelar");
const inputImagen = document.getElementById("imagen");
const vistaPrevia = document.getElementById("vistaPrevia");
const ayudaFoto = document.getElementById("ayudaFoto");
const cuerpoProductos = document.getElementById("cuerpoProductos");
const buscarAdmin = document.getElementById("buscarAdmin");
const cuerpoPedidos = document.getElementById("cuerpoPedidos");
const filtroEstado = document.getElementById("filtroEstado");
const errorPedidos = document.getElementById("errorPedidos");

const CAMPOS = ["nombre", "marca", "categoria", "subcategoria", "precio", "stock", "descripcion"];

// ---------- pestañas ----------
document.querySelectorAll(".pestana").forEach((boton) => {
    boton.addEventListener("click", () => {
        document.querySelectorAll(".pestana").forEach((b) => b.classList.remove("activa"));
        document.querySelectorAll(".seccion-admin").forEach((s) => (s.hidden = true));
        boton.classList.add("activa");
        document.getElementById(boton.dataset.seccion).hidden = false;
        // recargar los pedidos al abrir la pestaña
        if (boton.dataset.seccion === "seccionPedidos") cargarPedidos();
    });
});

// ---------- productos ----------

async function cargarProductos() {
    try {
        productos = await pedir("/productos");
        dibujarProductos();
        llenarSugerencias();
    } catch (error) {
        cuerpoProductos.innerHTML =
            '<tr><td colspan="6">No se pudieron cargar los productos: ' + escapar(error.message) + "</td></tr>";
    }
}

function dibujarProductos() {
    const texto = buscarAdmin.value.trim().toLowerCase();
    const lista = productos.filter((p) => p.nombre.toLowerCase().includes(texto));
    document.getElementById("totalProductos").textContent = lista.length;

    if (lista.length === 0) {
        cuerpoProductos.innerHTML = '<tr><td colspan="6">No hay productos para mostrar.</td></tr>';
        return;
    }

    cuerpoProductos.innerHTML = lista
        .map(
            (p) => `
      <tr>
        <td><img class="foto-tabla" src="${escapar(API_URL + p.imagen)}" alt="${escapar(p.nombre)}" loading="lazy"></td>
        <td><strong>${escapar(p.nombre)}</strong><br><small>${escapar(p.marca || "")}</small></td>
        <td>${escapar(p.categoria)}<br><small>${escapar(p.subcategoria || "")}</small></td>
        <td>${formatearPrecio(p.precio)}</td>
        <td class="${p.stock === 0 ? "sin-stock" : ""}">${p.stock}</td>
        <td class="acciones-admin">
          <button type="button" class="btn btn-chico btn-secundario" data-editar="${p._id}">Editar</button>
          <button type="button" class="btn btn-chico btn-rojo" data-eliminar="${p._id}">Eliminar</button>
        </td>
      </tr>`,
        )
        .join("");

    // imagen de respaldo si la foto no carga
    cuerpoProductos.querySelectorAll("img.foto-tabla").forEach((img, i) => {
        asignarImagenRespaldo(img, lista[i]);
    });
}

// sugerencias de categorías y subcategorías
function llenarSugerencias() {
    const unicos = (campo) => [...new Set(productos.map((p) => p[campo]).filter(Boolean))].sort();
    document.getElementById("listaCategorias").innerHTML = unicos("categoria")
        .map((c) => `<option value="${escapar(c)}">`)
        .join("");
    document.getElementById("listaSubcategorias").innerHTML = unicos("subcategoria")
        .map((c) => `<option value="${escapar(c)}">`)
        .join("");
}

// botones editar y eliminar de la tabla
cuerpoProductos.addEventListener("click", (e) => {
    const idEditar = e.target.dataset.editar;
    const idEliminar = e.target.dataset.eliminar;
    if (idEditar) empezarEdicion(idEditar);
    if (idEliminar) eliminarProducto(idEliminar, e.target);
});

buscarAdmin.addEventListener("input", dibujarProductos);

// ---------- formulario ----------
function mostrarError(texto) {
    errorProducto.textContent = texto;
    errorProducto.style.display = texto ? "block" : "none";
}

function empezarEdicion(id) {
    const p = productos.find((x) => x._id === id);
    if (!p) return;

    idEditando = id;
    CAMPOS.forEach((campo) => (document.getElementById(campo).value = p[campo] ?? ""));
    inputImagen.value = "";
    vistaPrevia.src = API_URL + p.imagen;
    vistaPrevia.hidden = false;

    tituloForm.textContent = "Editando: " + p.nombre;
    btnGuardar.textContent = "Guardar cambios";
    btnCancelar.hidden = false;
    ayudaFoto.textContent = "Deja este campo vacío para conservar la foto actual.";
    mostrarError("");
    form.scrollIntoView({ behavior: "smooth" });
}

function limpiarFormulario() {
    idEditando = null;
    form.reset();
    vistaPrevia.hidden = true;
    vistaPrevia.removeAttribute("src");
    tituloForm.textContent = "Nuevo producto";
    btnGuardar.textContent = "Crear producto";
    btnCancelar.hidden = true;
    ayudaFoto.textContent = "JPG, PNG, WEBP o GIF de hasta 5 MB. Obligatoria al crear.";
    mostrarError("");
}

btnCancelar.addEventListener("click", limpiarFormulario);

// vista previa de la foto elegida
inputImagen.addEventListener("change", () => {
    const archivo = inputImagen.files[0];
    if (!archivo) return;
    vistaPrevia.src = URL.createObjectURL(archivo);
    vistaPrevia.hidden = false;
});

// validar el formulario antes de enviarlo
function validarFormulario() {
    const v = (id) => document.getElementById(id).value.trim();
    if (!v("nombre")) return "El nombre es obligatorio";
    if (!v("marca")) return "La marca es obligatoria";
    if (!v("categoria")) return "La categoría es obligatoria";
    if (!v("subcategoria")) return "La subcategoría es obligatoria";
    if (!(Number(v("precio")) > 0)) return "El precio debe ser mayor que 0";
    const stock = Number(v("stock"));
    if (v("stock") === "" || !Number.isInteger(stock) || stock < 0) return "El stock debe ser un número entero de 0 o más";
    if (!v("descripcion")) return "La descripción es obligatoria";

    const archivo = inputImagen.files[0];
    if (!idEditando && !archivo) return "La foto del producto es obligatoria";
    if (archivo && archivo.size > 5 * 1024 * 1024) return "La foto no puede pasar de 5 MB";
    return "";
}

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const error = validarFormulario();
    if (error) return mostrarError(error);
    mostrarError("");

    // FormData para poder enviar la foto
    const datos = new FormData();
    CAMPOS.forEach((campo) => datos.append(campo, document.getElementById(campo).value.trim()));
    if (inputImagen.files[0]) datos.append("imagen", inputImagen.files[0]);

    btnGuardar.disabled = true;
    try {
        if (idEditando) {
            await pedir("/productos/" + idEditando, { method: "PUT", body: datos });
            aviso("Producto actualizado");
        } else {
            await pedir("/productos", { method: "POST", body: datos });
            aviso("Producto creado");
        }
        limpiarFormulario();
        await cargarProductos();
    } catch (err) {
        mostrarError(err.message);
    } finally {
        btnGuardar.disabled = false;
    }
});

async function eliminarProducto(id, boton) {
    const p = productos.find((x) => x._id === id);
    if (!p || !confirm(`¿Eliminar "${p.nombre}"? Esta acción no se puede deshacer.`)) return;

    boton.disabled = true;
    try {
        await pedir("/productos/" + id, { method: "DELETE" });
        aviso("Producto eliminado");
        if (idEditando === id) limpiarFormulario();
        await cargarProductos();
    } catch (err) {
        aviso(err.message, "error");
        boton.disabled = false;
    }
}

// ---------- pedidos ----------

async function cargarPedidos() {
    errorPedidos.style.display = "none";
    try {
        pedidos = await pedir("/pedidos");
        dibujarPedidos();
    } catch (error) {
        errorPedidos.textContent = "No se pudieron cargar los pedidos: " + error.message;
        errorPedidos.style.display = "block";
    }
}

function dibujarPedidos() {
    const estado = filtroEstado.value;
    const lista = estado ? pedidos.filter((p) => p.estado === estado) : pedidos;
    document.getElementById("totalPedidos").textContent = lista.length;

    if (lista.length === 0) {
        cuerpoPedidos.innerHTML = '<tr><td colspan="6">No hay pedidos para mostrar.</td></tr>';
        return;
    }

    cuerpoPedidos.innerHTML = lista
        .map((p) => {
            // por si el cliente ya no existe
            const cliente = p.usuario
                ? `${escapar(p.usuario.nombre)}<br><small>${escapar(p.usuario.email)}</small>`
                : "<small>(usuario eliminado)</small>";
            const fecha = new Date(p.fecha).toLocaleString("es-DO", { dateStyle: "medium", timeStyle: "short" });
            const items = p.items
                .map((i) => `<li>${escapar(i.nombre)} x${i.cantidad}</li>`)
                .join("");
            const opciones = ESTADOS.map(
                (e) => `<option value="${e}" ${e === p.estado ? "selected" : ""}>${e}</option>`,
            ).join("");

            return `
      <tr>
        <td>${fecha}</td>
        <td>${cliente}</td>
        <td><ul class="lista-items-admin">${items}</ul></td>
        <td>${formatearPrecio(p.total)}</td>
        <td><span class="badge estado-${escapar(p.estado)}">${escapar(p.estado.toUpperCase())}</span></td>
        <td><select class="select-estado" data-pedido="${p._id}" aria-label="Cambiar estado">${opciones}</select></td>
      </tr>`;
        })
        .join("");
}

filtroEstado.addEventListener("change", dibujarPedidos);

// cambiar el estado de un pedido
cuerpoPedidos.addEventListener("change", async (e) => {
    const select = e.target;
    if (!select.dataset.pedido) return;

    const pedido = pedidos.find((p) => p._id === select.dataset.pedido);
    const estadoAnterior = pedido.estado;
    select.disabled = true;
    try {
        const respuesta = await pedir(`/pedidos/${pedido._id}/estado`, {
            method: "PUT",
            body: { estado: select.value },
        });
        pedido.estado = respuesta.pedido.estado;
        aviso(respuesta.mensaje);
        dibujarPedidos();
    } catch (err) {
        select.value = estadoAnterior;
        select.disabled = false;
        aviso(err.message, "error");
    }
});

// ---------- inicio ----------
if (esAdmin) {
    cargarProductos();
}
