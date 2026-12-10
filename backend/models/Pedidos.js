const mongoose = require("mongoose");
const itemPedidoSchema = require("./Item");

const pedidoSchema = new mongoose.Schema({
    usuario: {
        type: mongoose.Schema.Types.ObjectId, // referencia a la colección de usuarios
        ref: "Usuario",
        required: true,
    },
    items: {
        type: [itemPedidoSchema],
        required: true,
        validate: {
            validator: (array) => Array.isArray(array) && array.length > 0,
            message: "El pedido debe tener al menos un producto",
        },
    },
    total: {
        type: Number,
        required: true,
        min: 0,
    },
    estado: {
        type: String,
        enum: ["pendiente", "enviado", "entregado"],
        default: "pendiente",
    },
    fecha: {
        type: Date,
        default: Date.now,
    },
});

module.exports = mongoose.model("Pedido", pedidoSchema);
