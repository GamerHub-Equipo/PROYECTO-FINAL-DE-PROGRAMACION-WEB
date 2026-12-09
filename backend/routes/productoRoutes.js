const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const verificarToken = require('../middlewares/verificarToken');
const verificarRol = require('../middlewares/verificarRol');
const {
  listarProductos,
  obtenerProducto,
  crearProducto,
  actualizarProducto,
  eliminarProducto
} = require('../controllers/productoController');

const router = express.Router();
const extensionesPermitidas = new Set(['.jpg', '.jpeg', '.png', '.webp', '.gif']);
const tiposPermitidos = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

// Guarda cada imagen con un nombre único para evitar sobrescribir archivos existentes.
const almacenamiento = multer.diskStorage({
  destination: path.join(__dirname, '..', 'uploads'),
  filename: (req, file, callback) => {
    const extensionesPorTipo = {
      'image/jpeg': '.jpg',
      'image/png': '.png',
      'image/webp': '.webp',
      'image/gif': '.gif'
    };
    callback(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${extensionesPorTipo[file.mimetype]}`);
  }
});

const procesarImagen = multer({
  storage: almacenamiento,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    // Comprueba extensión y MIME para limitar el tipo de archivo y suplantaciones simples.
    const extension = path.extname(file.originalname).toLowerCase();
    if (!extensionesPermitidas.has(extension) || !tiposPermitidos.has(file.mimetype)) {
      const error = new Error('La imagen debe ser JPG, PNG, WEBP o GIF');
      error.statusCode = 400;
      return callback(error);
    }
    callback(null, true);
  }
}).single('imagen');

function subirImagen(req, res, next) {
  procesarImagen(req, res, (error) => {
    if (!error) return next();
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ mensaje: 'La imagen no puede superar los 5 MB' });
    }
    if (error instanceof multer.MulterError || error.statusCode === 400) {
      return res.status(400).json({ mensaje: error.message });
    }
    console.error('Error al subir imagen:', error);
    res.status(500).json({ mensaje: 'Error del servidor al subir la imagen' });
  });
}

// La consulta del catálogo es pública; los cambios requieren token y rol de administrador.
router.get('/', listarProductos);
router.get('/:id', obtenerProducto);
router.post('/', verificarToken, verificarRol('admin'), subirImagen, crearProducto);
router.put('/:id', verificarToken, verificarRol('admin'), subirImagen, actualizarProducto);
router.delete('/:id', verificarToken, verificarRol('admin'), eliminarProducto);

module.exports = router;
