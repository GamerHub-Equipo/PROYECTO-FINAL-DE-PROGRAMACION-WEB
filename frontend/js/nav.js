// nav.js
// dibuja el menu de arriba segun quien inicio sesion

function cantidadEnCarrito() {
  let total = 0;
  try {
    const carrito = JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    carrito.forEach(item => { total += item.cantidad; });
  } catch (error) {
    total = 0;
  }
  return total;
}

function dibujarNavbar() {
  const nav = document.getElementById('navbar');
  if (!nav) return;

  const usuario = getUsuario();
  const carrito = 'Carrito (<span id="contador">' + cantidadEnCarrito() + '</span>)';
  let html = usuario ? '<a href="index.html">Catálogo</a>' : '';

  if (!usuario) {
    // sin sesion
    html += '<a href="login.html">Iniciar sesión</a>';
    html += '<a href="registro.html">Registrarse</a>';
  } else if (usuario.rol === 'admin') {
    // el admin ve el panel y no ve carrito
    html += '<a href="admin.html">Panel de administración</a>';
    html += '<span class="saludo">Hola, ' + escapar(usuario.nombre || 'admin') + '</span>';
    html += '<button id="btnSalir" class="btn-salir">Salir</button>';
  } else {
    // cliente
    html += '<a href="carrito.html">' + carrito + '</a>';
    html += '<a href="mis-pedidos.html">Mis pedidos</a>';
    html += '<span class="saludo">Hola, ' + escapar(usuario.nombre || 'cliente') + '</span>';
    html += '<button id="btnSalir" class="btn-salir">Salir</button>';
  }

  nav.innerHTML = html;

  const btnSalir = document.getElementById('btnSalir');
  if (btnSalir) {
    btnSalir.addEventListener('click', cerrarSesion);
  }
}

dibujarNavbar();
