const Pedido = require("../models/Pedidos");
const Producto = require("../models/Producto");

// POST /pedidos
const crearPedido = async (req, res) => {
    try {
        const { items } = req.body;

        //Validar que vengan productos en la petición
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ mensaje: "El carrito está vacío." });
        }

        let totalCalculado = 0;
        const itemsProcesados = [];
        const productosParaActualizar = [];

        //Verificar cada producto en la BD (precios reales y stock disponible)
        for (const item of items) {
            const productoDB = await Producto.findById(item.producto);

            if (!productoDB) {
                return res.status(404).json({
                    mensaje: `El producto con ID ${item.producto} no existe.`,
                });
            }

            if (!item.cantidad || item.cantidad < 1) {
                return res.status(400).json({
                    mensaje: `Cantidad inválida para el producto ${productoDB.nombre}.`,
                });
            }

            // Regla de negocio: rechazar con 400 si no alcanza el stock
            if (productoDB.stock < item.cantidad) {
                return res.status(400).json({
                    mensaje: `Stock insuficiente para "${productoDB.nombre}". Disponible: ${productoDB.stock}`,
                });
            }

            // Recalcular subtotal usando el precio real de la BD (nunca el del frontend)
            totalCalculado += productoDB.precio * item.cantidad;

            // Armar el subdocumento con la estructura de ItemPedido
            itemsProcesados.push({
                producto: productoDB._id,
                nombre: productoDB.nombre,
                precio: productoDB.precio,
                cantidad: item.cantidad,
            });

            // Guardar referencia para descontar stock solo si TODO el carrito es válido
            productosParaActualizar.push({
                doc: productoDB,
                cantidad: item.cantidad,
            });
        }

        // 3. Descontar el stock de cada producto (ya validamos que todos tienen stock)
        for (const registro of productosParaActualizar) {
            registro.doc.stock -= registro.cantidad;
            await registro.doc.save();
        }

        // 4. Crear y guardar el pedido asociado al usuario autenticado (req.usuario)
        const nuevoPedido = new Pedido({
            usuario: req.usuario.id, // Asegúrate de que coincida con lo que guarda verificarToken (id o _id)
            items: itemsProcesados,
            total: totalCalculado,
        });

        await nuevoPedido.save();

        return res.status(201).json({
            mensaje: "Pedido realizado con éxito",
            pedido: nuevoPedido,
        });
    } catch (error) {
        console.error("Error al crear pedido:", error);
        return res
            .status(500)
            .json({ mensaje: "Error interno al procesar el pedido." });
    }
};

// GET /pedidos/mis-pedidos - Historial de pedidos del cliente autenticado
const obtenerMisPedidos = async (req, res) => {
    try {
        const pedidos = await Pedido.find({ usuario: req.usuario.id }).sort({
            fecha: -1,
        }); // Ordena del más reciente al más antiguo

        return res.status(200).json(pedidos);
    } catch (error) {
        console.error("Error al obtener mis pedidos:", error);
        return res
            .status(500)
            .json({ mensaje: "Error al obtener el historial de pedidos." });
    }
};

module.exports = {
    crearPedido,
    obtenerMisPedidos,
};
