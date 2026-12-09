// Carga productos y filtros del catálogo usando la API del backend.
const contenedorCatalogo = document.getElementById('catalogoProductos');
const estadoCatalogo = document.getElementById('estadoCatalogo');
const campoBusqueda = document.getElementById('buscarProducto');
const filtroCategoria = document.getElementById('filtroCategoria');
const filtroSubcategoria = document.getElementById('filtroSubcategoria');
let temporizadorBusqueda;
let productosDisponibles = [];

function crearTarjeta(producto) {
  const imagen = API_URL + producto.imagen;
  return `
    <article class="tarjeta-producto">
      <a class="enlace-imagen-producto" href="detalle.html?id=${encodeURIComponent(producto._id)}">
        <img src="${escapar(imagen)}" alt="${escapar(producto.nombre)}" loading="lazy">
      </a>
      <div class="contenido-tarjeta">
        <p class="categoria-producto">${escapar(producto.categoria)}</p>
        <h2><a href="detalle.html?id=${encodeURIComponent(producto._id)}">${escapar(producto.nombre)}</a></h2>
        <p class="precio-producto">${formatearPrecio(producto.precio)}</p>
        <div class="acciones-tarjeta">
          <a class="btn btn-secundario" href="detalle.html?id=${encodeURIComponent(producto._id)}">Ver detalles</a>
          <button type="button" class="btn btn-agregar" ${producto.stock === 0 ? 'disabled' : ''}>
            ${producto.stock === 0 ? 'Sin stock' : 'Agregar al carrito'}
          </button>
        </div>
      </div>
    </article>
  `;
}

async function cargarProductos() {
  estadoCatalogo.textContent = 'Cargando productos...';
  contenedorCatalogo.innerHTML = '';
  const parametros = new URLSearchParams();
  if (campoBusqueda.value.trim()) parametros.set('buscar', campoBusqueda.value.trim());
  if (filtroCategoria.value) parametros.set('categoria', filtroCategoria.value);
  if (filtroSubcategoria.value) parametros.set('subcategoria', filtroSubcategoria.value);
  const sufijo = parametros.toString() ? `?${parametros.toString()}` : '';

  try {
    const productos = await pedir(`/productos${sufijo}`);
    if (!Array.isArray(productos)) throw new Error('La respuesta del catálogo no es válida');
    estadoCatalogo.textContent = productos.length ? '' : 'No se encontraron productos.';
    contenedorCatalogo.innerHTML = productos.map(crearTarjeta).join('');
    contenedorCatalogo.querySelectorAll('.enlace-imagen-producto img').forEach((imagen, indice) => {
      asignarImagenRespaldo(imagen, productos[indice]);
    });
    contenedorCatalogo.querySelectorAll('.btn-agregar').forEach((boton, indice) => {
      boton.addEventListener('click', () => agregarProductoAlCarrito(productos[indice]));
    });
  } catch (error) {
    console.error('No se pudo cargar el catálogo:', error);
    estadoCatalogo.textContent = `No se pudieron cargar los productos: ${error.message}`;
  }
}

async function cargarCategorias() {
  try {
    // Deriva las opciones desde los productos existentes para mantener filtros sincronizados.
    const productos = await pedir('/productos');
    if (!Array.isArray(productos)) throw new Error('La respuesta del catálogo no es válida');
    productosDisponibles = productos;
    const categorias = [...new Set(productos.map(producto => producto.categoria).filter(Boolean))]
      .sort((a, b) => a.localeCompare(b, 'es'));
    filtroCategoria.innerHTML = '<option value="">Todas las categorías</option>';
    categorias.forEach(categoria => {
      const opcion = document.createElement('option');
      opcion.value = categoria;
      opcion.textContent = categoria;
      filtroCategoria.appendChild(opcion);
    });
    actualizarSubcategorias();
  } catch (error) {
    console.error('No se pudieron cargar las categorías:', error);
    estadoCatalogo.textContent = `No se pudieron cargar las categorías: ${error.message}`;
  }
}

function actualizarSubcategorias() {
  const categoriaSeleccionada = filtroCategoria.value;
  const subcategorias = [...new Set(productosDisponibles
    .filter(producto => !categoriaSeleccionada || producto.categoria === categoriaSeleccionada)
    .map(producto => producto.subcategoria)
    .filter(Boolean))]
    .sort((a, b) => a.localeCompare(b, 'es'));

  filtroSubcategoria.innerHTML = '<option value="">Todas las subcategorías</option>';
  subcategorias.forEach(subcategoria => {
    const opcion = document.createElement('option');
    opcion.value = subcategoria;
    opcion.textContent = subcategoria;
    filtroSubcategoria.appendChild(opcion);
  });
  filtroSubcategoria.disabled = subcategorias.length === 0;
}

campoBusqueda.addEventListener('input', () => {
  clearTimeout(temporizadorBusqueda);
  temporizadorBusqueda = setTimeout(cargarProductos, 250);
});
filtroCategoria.addEventListener('change', () => {
  actualizarSubcategorias();
  cargarProductos();
});
filtroSubcategoria.addEventListener('change', cargarProductos);

if (protegerPagina()) {
  // Primero se preparan las categorías y luego se aplica la consulta inicial del catálogo.
  (async function iniciarCatalogo() {
    await cargarCategorias();
    await cargarProductos();
  })();
}
