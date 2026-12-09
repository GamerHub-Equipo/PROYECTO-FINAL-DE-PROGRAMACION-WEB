// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const { registro, login } = require('../controllers/authController');

// El registro y el inicio de sesión son públicos; el resto de rutas valida el token.
router.post('/registro', registro);
router.post('/login', login);

module.exports = router;
