const fs = require('fs/promises');
const path = require('path');
const Producto = require('../models/Producto');

const uploadsDir = path.join(__dirname, '..', 'uploads');

// Reutiliza la validación en altas y ediciones; en una edición conserva campos omitidos.
function datosProducto(body, productoExistente) {
  const nombre = body.nombre === undefined ? productoExistente && productoExistente.nombre : body.nombre;
  const marca = body.marca === undefined ? productoExistente && productoExistente.marca : body.marca;
  const descripcion = body.descripcion === undefined ? productoExistente && productoExistente.descripcion : body.descripcion;
  const categoria = body.categoria === undefined ? productoExistente && productoExistente.categoria : body.categoria;
  const subcategoria = body.subcategoria === undefined ? productoExistente && productoExistente.subcategoria : body.subcategoria;
  const precio = body.precio === undefined ? productoExistente && productoExistente.precio : Number(body.precio);
  const stock = body.stock === undefined ? productoExistente && productoExistente.stock : Number(body.stock);

  if (typeof nombre !== 'string' || !nombre.trim()) {
    return { error: 'El nombre es obligatorio' };
  }
  if (typeof marca !== 'string' || !marca.trim()) {
    return { error: 'La marca es obligatoria' };
  }
  if (typeof descripcion !== 'string' || !descripcion.trim()) {
    return { error: 'La descripción es obligatoria' };
  }
  if (typeof categoria !== 'string' || !categoria.trim()) {
    return { error: 'La categoría es obligatoria' };
  }
  if (typeof subcategoria !== 'string' || !subcategoria.trim()) {
    return { error: 'La subcategoría es obligatoria' };
  }
  if (!Number.isFinite(precio) || precio <= 0) {
    return { error: 'El precio debe ser un número mayor que 0' };
  }
  if (!Number.isInteger(stock) || stock < 0) {
    return { error: 'El stock debe ser un número entero no negativo' };
  }

  return {
    valores: {
      nombre: nombre.trim(),
      marca: marca.trim(),
      descripcion: descripcion.trim(),
      categoria: categoria.trim(),
      subcategoria: subcategoria.trim(),
      precio,
      stock
    }
  };
}

async function eliminarArchivoImagen(imagen) {
  // Solo elimina archivos subidos en la raíz; conserva imágenes incluidas en carpetas de catálogo.
  const nombreArchivo = path.basename(imagen || '');
  if (!nombreArchivo || imagen !== `/uploads/${nombreArchivo}`) return;

  try {
    await fs.unlink(path.join(uploadsDir, nombreArchivo));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

async function limpiarImagenSubida(req) {
  if (!req.file) return;
  // Si la petición no se puede guardar, elimina el archivo temporal para no dejar basura.
  try {
    await fs.unlink(req.file.path);
  } catch (error) {
    if (error.code !== 'ENOENT') {
      console.error('No se pudo limpiar la imagen subida:', error);
    }
  }
}

function errorValidacion(error) {
  return error.name === 'ValidationError' || error.name === 'CastError';
}

const listarProductos = async (req, res) => {
  try {
    const filtro = {};
    if (typeof req.query.buscar === 'string' && req.query.buscar.trim()) {
      // Escapa caracteres especiales para que el texto de búsqueda no se interprete como regex.
      const texto = req.query.buscar.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filtro.nombre = { $regex: texto, $options: 'i' };
    }
    if (typeof req.query.categoria === 'string' && req.query.categoria.trim()) {
      filtro.categoria = req.query.categoria.trim();
    }
    if (typeof req.query.subcategoria === 'string' && req.query.subcategoria.trim()) {
      filtro.subcategoria = req.query.subcategoria.trim();
    }

    const productos = await Producto.find(filtro).sort({ nombre: 1 });
    res.json(productos);
  } catch (error) {
    console.error('Error al listar productos:', error);
    res.status(500).json({ mensaje: 'Error del servidor al listar productos' });
  }
};

const obtenerProducto = async (req, res) => {
  if (!mongooseIdValido(req.params.id)) {
    return res.status(400).json({ mensaje: 'El id del producto no es válido' });
  }

  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }
    res.json(producto);
  } catch (error) {
    console.error('Error al obtener producto:', error);
    res.status(500).json({ mensaje: 'Error del servidor al obtener el producto' });
  }
};

const crearProducto = async (req, res) => {
  const resultado = datosProducto(req.body);
  if (resultado.error) {
    await limpiarImagenSubida(req);
    return res.status(400).json({ mensaje: resultado.error });
  }
  if (!req.file) {
    return res.status(400).json({ mensaje: 'La imagen del producto es obligatoria' });
  }

  try {
    const producto = await Producto.create({
      ...resultado.valores,
      imagen: `/uploads/${req.file.filename}`
    });
    res.status(201).json({ mensaje: 'Producto creado correctamente', producto });
  } catch (error) {
    await limpiarImagenSubida(req);
    if (errorValidacion(error)) {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error('Error al crear producto:', error);
    res.status(500).json({ mensaje: 'Error del servidor al crear el producto' });
  }
};

const actualizarProducto = async (req, res) => {
  if (!mongooseIdValido(req.params.id)) {
    await limpiarImagenSubida(req);
    return res.status(400).json({ mensaje: 'El id del producto no es válido' });
  }

  try {
    const producto = await Producto.findById(req.params.id);
    if (!producto) {
      await limpiarImagenSubida(req);
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    const resultado = datosProducto(req.body, producto);
    if (resultado.error) {
      await limpiarImagenSubida(req);
      return res.status(400).json({ mensaje: resultado.error });
    }

    const imagenAnterior = producto.imagen;
    Object.assign(producto, resultado.valores);
    if (req.file) producto.imagen = `/uploads/${req.file.filename}`;
    await producto.save();

    let advertencia;
    if (req.file) {
      try {
        await eliminarArchivoImagen(imagenAnterior);
      } catch (error) {
        console.error('No se pudo eliminar la imagen anterior:', error);
        advertencia = 'No se pudo eliminar la imagen anterior del servidor';
      }
    }

    res.json({
      mensaje: 'Producto actualizado correctamente',
      producto,
      ...(advertencia ? { advertencia } : {})
    });
  } catch (error) {
    await limpiarImagenSubida(req);
    if (errorValidacion(error)) {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error('Error al actualizar producto:', error);
    res.status(500).json({ mensaje: 'Error del servidor al actualizar el producto' });
  }
};

const eliminarProducto = async (req, res) => {
  if (!mongooseIdValido(req.params.id)) {
    return res.status(400).json({ mensaje: 'El id del producto no es válido' });
  }

  try {
    const producto = await Producto.findByIdAndDelete(req.params.id);
    if (!producto) {
      return res.status(404).json({ mensaje: 'Producto no encontrado' });
    }

    let advertencia;
    try {
      await eliminarArchivoImagen(producto.imagen);
    } catch (error) {
      console.error('No se pudo eliminar la imagen del producto:', error);
      advertencia = 'El producto se eliminó, pero no se pudo eliminar su imagen del servidor';
    }

    res.json({
      mensaje: 'Producto eliminado correctamente',
      ...(advertencia ? { advertencia } : {})
    });
  } catch (error) {
    console.error('Error al eliminar producto:', error);
    res.status(500).json({ mensaje: 'Error del servidor al eliminar el producto' });
  }
};

function mongooseIdValido(id) {
  // Mongoose puede lanzar CastError con IDs mal formados; se validan antes de consultar.
  return /^[a-f\d]{24}$/i.test(id);
}

module.exports = {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
};
