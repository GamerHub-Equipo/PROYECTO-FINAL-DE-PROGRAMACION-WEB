const express = require("express");
const router = express.Router();
const {
    crearPedido,
    obtenerMisPedidos,
    listarTodosLosPedidos,
    cambiarEstadoPedido,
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

// Rutas exclusivas para el administrador
router.get("/", verificarToken, verificarRol("admin"), listarTodosLosPedidos);
router.put(
    "/:id/estado",
    verificarToken,
    verificarRol("admin"),
    cambiarEstadoPedido,
);

module.exports = router;
