// Obtiene el producto solicitado en ?id=... y muestra su información individual.
const parametrosDetalle = new URLSearchParams(window.location.search);
const idProducto = parametrosDetalle.get('id');
const estadoDetalle = document.getElementById('estadoDetalle');
const contenedorDetalle = document.getElementById('detalleProducto');

async function cargarDetalle() {
  if (!idProducto) {
    estadoDetalle.textContent = 'Falta el identificador del producto.';
    return;
  }

  try {
    const producto = await pedir(`/productos/${encodeURIComponent(idProducto)}`);
    const imagen = API_URL + producto.imagen;
    estadoDetalle.textContent = '';
    document.title = `GamerHub - ${producto.nombre}`;
    const disponible = producto.stock > 0;
    contenedorDetalle.innerHTML = `
      <article class="detalle-producto">
        <img class="imagen-detalle" src="${escapar(imagen)}" alt="${escapar(producto.nombre)}">
        <div class="contenido-detalle">
          <p class="categoria-producto">${escapar(producto.categoria)}</p>
          <h1>${escapar(producto.nombre)}</h1>
          <p><strong>Marca:</strong> ${escapar(producto.marca)}</p>
          <p><strong>Subcategoría:</strong> ${escapar(producto.subcategoria)}</p>
          <p class="descripcion-producto">${escapar(producto.descripcion)}</p>
          <p class="precio-producto">${formatearPrecio(producto.precio)}</p>
          <p class="stock-producto">${disponible ? `Stock disponible: ${producto.stock}` : 'Stock disponible: 0'}</p>
          <p class="disponibilidad ${disponible ? 'disponible' : 'agotado'}">
            ${disponible ? 'Disponible' : 'Agotado'}
          </p>
          <button type="button" id="btnAgregarDetalle" class="btn" ${producto.stock === 0 ? 'disabled' : ''}>
            Agregar al carrito
          </button>
        </div>
      </article>
    `;
    asignarImagenRespaldo(contenedorDetalle.querySelector('.imagen-detalle'), producto);
    document.getElementById('btnAgregarDetalle').addEventListener('click', () => agregarProductoAlCarrito(producto));
  } catch (error) {
    console.error('No se pudo cargar el producto:', error);
    estadoDetalle.textContent = error.message === 'Producto no encontrado'
      ? 'El producto que buscas no existe.'
      : `No se pudo cargar el producto: ${error.message}`;
  }
}

if (protegerPagina()) {
  cargarDetalle();
}
