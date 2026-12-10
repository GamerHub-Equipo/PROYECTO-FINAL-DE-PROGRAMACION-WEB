const express = require("express");
const router = express.Router();
const {
    crearPedido,
    obtenerMisPedidos,
} = require("../controllers/pedidoController");
const verificarToken = require("../middlewares/verificarToken");
const verificarRol = require("../middlewares/verificarRol");

// Rutas exclusivas para clientes autenticados
router.post("/", verificarToken, verificarRol("cliente"), crearPedido);
router.get(
    "/mis-pedidos",
    verificarToken,
    verificarRol("cliente"),
    obtenerMisPedidos,
);

module.exports = router;
