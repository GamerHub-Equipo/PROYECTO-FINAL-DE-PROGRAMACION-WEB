require('dotenv').config();
const fs = require('fs/promises');
const path = require('path');
const mongoose = require('mongoose');
const Producto = require('./models/Producto');

// Relaciona los nombres de productos con archivos existentes dentro de uploads/.
const uploadsDir = path.join(__dirname, 'uploads');
const extensionesImagen = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']);
const prioridadExtension = new Map([
  ['.jpg', 0],
  ['.jpeg', 1],
  ['.png', 2],
  ['.webp', 3],
  ['.gif', 4],
  ['.svg', 5]
]);
const aliasArchivoPorProducto = new Map([
  ['pc-gaming-intel-core-i5', 'pc-gaming-intel-i5'],
  ['geforce-rtx-4060-8gb', 'asus-rtx-4060'],
  ['ryzen-7-5700x', 'amd-ryzen-7-5700x'],
  ['kingston-fury-beast-16gb-ddr4', 'kingston-fury-beast-16gb'],
  ['samsung-odyssey-g5-27', 'samsung-odyssey-g5'],
  ['asus-tuf-gaming-vg27aq', 'asus-tuf-vg27aq'],
  ['xiaomi-curved-gaming-monitor-34', 'xiaomi-curved-34'],
  ['dualsense-wireless-controller', 'sony-dualsense'],
  ['nintendo-switch-carrying-case', 'nintendo-switch-case'],
  ['monitor-arm-dual', 'north-bayou-monitor-arm'],
  ['rgb-led-strip-5m', 'govee-rgb-led-strip'],
  ['elgato-stream-deck-mk-2', 'elgato-stream-deck-mk2'],
  ['logitech-c920-hd-pro', 'logitech-c920'],
  ['tp-link-usb-bluetooth-5-0', 'tp-link-bluetooth-5'],
  ['cable-ethernet-cat-6-10m', 'ethernet-cat6-10m'],
  ['xiaomi-mi-smart-led-bulb', 'xiaomi-smart-led-bulb']
]);

function slug(texto) {
  // Normaliza los nombres para comparar productos con nombres de archivo.
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

async function listarImagenes(directorio, relativas = []) {
  const entradas = await fs.readdir(directorio, { withFileTypes: true });
  const imagenes = [];

  for (const entrada of entradas) {
    const rutaCompleta = path.join(directorio, entrada.name);
    // Recorre subcarpetas y conserva la ruta para construir la URL pública /uploads/...
    if (entrada.isDirectory()) {
      imagenes.push(...await listarImagenes(rutaCompleta, relativas.concat(entrada.name)));
    } else if (entrada.isFile()) {
      imagenes.push({
        nombre: entrada.name,
        ruta: relativas.concat(entrada.name).join('/')
      });
    }
  }

  return imagenes;
}

async function sincronizarImagenes() {
  if (!process.env.MONGODB_URI) {
    throw new Error('Configura MONGODB_URI en backend/.env antes de sincronizar imágenes');
  }

  // Indexa las imágenes por nombre normalizado y elige una extensión prioritaria si hay duplicados.
  const archivos = await listarImagenes(uploadsDir);
  const imagenesPorSlug = new Map();

  for (const archivo of archivos) {
    const extension = path.extname(archivo.nombre).toLowerCase();
    if (!extensionesImagen.has(extension)) continue;

    const nombreSlug = slug(path.basename(archivo.nombre, extension));
    const imagenActual = imagenesPorSlug.get(nombreSlug);
    if (nombreSlug && (!imagenActual || prioridadExtension.get(extension) < imagenActual.prioridad)) {
      imagenesPorSlug.set(nombreSlug, {
        ruta: archivo.ruta,
        prioridad: prioridadExtension.get(extension)
      });
    }
  }

  await mongoose.connect(process.env.MONGODB_URI);
  let actualizados = 0;
  const sinImagen = [];

  try {
    const productos = await Producto.find({}, 'nombre imagen');
    for (const producto of productos) {
      const nombreSlug = slug(producto.nombre);
      const nombreArchivo = aliasArchivoPorProducto.get(nombreSlug) || nombreSlug;
      const imagen = imagenesPorSlug.get(nombreArchivo);
      if (!imagen) {
        sinImagen.push(producto.nombre);
        continue;
      }

      const rutaImagen = `/uploads/${imagen.ruta}`;
      if (producto.imagen !== rutaImagen) {
        producto.imagen = rutaImagen;
        await producto.save();
        actualizados += 1;
      }
    }
  } finally {
    await mongoose.disconnect();
  }

  console.log(`Imágenes sincronizadas: ${actualizados} productos actualizados.`);
  console.log(`Productos sin archivo coincidente: ${sinImagen.length}.`);
  if (sinImagen.length) {
    console.log('Coloca imágenes con el nombre exacto del producto (slug) para actualizar los faltantes.');
  }
}

if (require.main === module) {
  sincronizarImagenes().catch((error) => {
    console.error('No se pudieron sincronizar las imágenes:', error.message);
    process.exitCode = 1;
  });
}

module.exports = { slug, sincronizarImagenes };
