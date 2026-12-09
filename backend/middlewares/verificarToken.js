// middlewares/verificarToken.js
// revisa que la peticion traiga un token bueno
const jwt = require('jsonwebtoken');

const verificarToken = (req, res, next) => {
  // el token llega en el header asi:  Authorization: Bearer <token>
  const header = req.headers['authorization'];

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ mensaje: 'Acceso denegado: falta el token' });
  }

  const token = header.split(' ')[1];

  try {
    const datos = jwt.verify(token, process.env.JWT_SECRET);
    // dejo los datos del usuario en req para que los usen los controllers
    req.usuario = { id: datos.id, rol: datos.rol, nombre: datos.nombre };
    next();
  } catch (error) {
    return res.status(401).json({ mensaje: 'Token inválido o vencido' });
  }
};

module.exports = verificarToken;
