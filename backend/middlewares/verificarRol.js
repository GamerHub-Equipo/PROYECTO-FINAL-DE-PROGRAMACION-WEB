// middlewares/verificarRol.js
// se usa DESPUES de verificarToken
// ejemplo: router.post('/', verificarToken, verificarRol('admin'), crearProducto)
const verificarRol = (...rolesPermitidos) => {
  return (req, res, next) => {
    if (!req.usuario) {
      return res.status(401).json({ mensaje: 'Primero debes iniciar sesión' });
    }
    if (!rolesPermitidos.includes(req.usuario.rol)) {
      return res.status(403).json({ mensaje: 'No tienes permiso para hacer esto' });
    }
    next();
  };
};

module.exports = verificarRol;
