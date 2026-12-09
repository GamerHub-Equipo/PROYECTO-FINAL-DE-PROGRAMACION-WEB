// controllers/authController.js
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Usuario = require('../models/Usuario');

// revisa que el correo tenga forma de correo
const emailValido = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// armo el usuario que se devuelve, asi nunca mando el password
const usuarioSinPassword = (u) => ({
  id: u._id,
  nombre: u.nombre,
  email: u.email,
  rol: u.rol
});

// POST /auth/registro
const registro = async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    if (!nombre || !email || !password) {
      return res.status(400).json({ mensaje: 'Nombre, correo y contraseña son obligatorios' });
    }
    if (!emailValido(email)) {
      return res.status(400).json({ mensaje: 'El correo no es válido' });
    }
    if (password.length < 6) {
      return res.status(400).json({ mensaje: 'La contraseña debe tener mínimo 6 caracteres' });
    }

    // si ya existe ese correo -> 409
    const existe = await Usuario.findOne({ email: email.toLowerCase() });
    if (existe) {
      return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });
    }

    // encripto la contraseña antes de guardar
    const passwordHash = await bcrypt.hash(password, 10);

    // OJO: el rol siempre es cliente, no lo leo del body
    // (si no cualquiera se registraria como admin)
    const usuario = await Usuario.create({
      nombre,
      email,
      password: passwordHash,
      rol: 'cliente'
    });

    res.status(201).json({
      mensaje: 'Usuario registrado correctamente',
      usuario: usuarioSinPassword(usuario)
    });
  } catch (error) {
    // 11000 es el error de mongo cuando se repite un campo unico
    if (error.code === 11000) {
      return res.status(409).json({ mensaje: 'Ese correo ya está registrado' });
    }
    console.error('Error en registro:', error);
    res.status(500).json({ mensaje: 'Error del servidor al registrar' });
  }
};

// POST /auth/login
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ mensaje: 'Correo y contraseña son obligatorios' });
    }

    const usuario = await Usuario.findOne({ email: email.toLowerCase() });

    // el mismo mensaje para correo malo y password mala
    if (!usuario) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    const coincide = await bcrypt.compare(password, usuario.password);
    if (!coincide) {
      return res.status(401).json({ mensaje: 'Correo o contraseña incorrectos' });
    }

    // el token guarda el id, el rol y el nombre
    const token = jwt.sign(
      { id: usuario._id, rol: usuario.rol, nombre: usuario.nombre },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.status(200).json({
      mensaje: 'Sesión iniciada',
      token,
      usuario: usuarioSinPassword(usuario)
    });
  } catch (error) {
    console.error('Error en login:', error);
    res.status(500).json({ mensaje: 'Error del servidor al iniciar sesión' });
  }
};

module.exports = { registro, login };
