const mongoose = require("mongoose");

const itemPedidoSchema = new mongoose.Schema(
    {
        producto: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Producto",
            required: true,
        },
        nombre: {
            type: String,
            required: true,
        },
        precio: {
            type: Number,
            required: true,
            min: 0,
        },
        cantidad: {
            type: Number,
            required: true,
            min: 1,
            validate: {
                validator: Number.isInteger,
                message: "La cantidad debe ser un número entero",
            },
        },
    },
    { _id: false },
);

module.exports = itemPedidoSchema;
