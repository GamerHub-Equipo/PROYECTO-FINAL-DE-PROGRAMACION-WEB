const contenedorPedidos = document.getElementById("contenedor-pedidos");
const mensajePedidos = document.getElementById("mensaje-pedidos");

async function cargarMisPedidos() {
    // Redirige automáticamente a login.html si no hay sesión, o a index.html si es admin
    if (!protegerPagina("cliente")) return;

    try {
        const pedidos = await pedir("/pedidos/mis-pedidos");

        if (!Array.isArray(pedidos) || pedidos.length === 0) {
            contenedorPedidos.innerHTML =
                "<p>Aún no has realizado ningún pedido.</p>";
            return;
        }

        contenedorPedidos.innerHTML = pedidos
            .map((pedido) => {
                const fechaFormateada = new Date(
                    pedido.fecha,
                ).toLocaleDateString("es-DO", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                });

                const listaItemsHtml = pedido.items
                    .map(
                        (item) => `
        <li>
          <span>${escapar(item.nombre)} (x${item.cantidad})</span>
          <span>${formatearPrecio(item.precio * item.cantidad)}</span>
        </li>
      `,
                    )
                    .join("");

                return `
        <article class="tarjeta-pedido">
          <div class="pedido-header">
            <span><strong>Fecha:</strong> ${fechaFormateada}</span>
            <span class="badge estado-${escapar(pedido.estado)}">${escapar(pedido.estado.toUpperCase())}</span>
          </div>
          <ul class="pedido-items">
            ${listaItemsHtml}
          </ul>
          <div class="pedido-footer">
            <strong>Total pagado: ${formatearPrecio(pedido.total)}</strong>
          </div>
        </article>
      `;
            })
            .join("");
    } catch (error) {
        mensajePedidos.textContent = error.message;
        mensajePedidos.style.display = "block";
    }
}

cargarMisPedidos();
