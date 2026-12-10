// seed.js
// llena la base de datos con productos, un admin y un cliente de prueba
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const Producto = require("./models/Producto");
const Usuario = require("./models/Usuario");
const Pedido = require("./models/Pedidos");

// lista de productos y script de fotos de seedProductos.js y syncProductImages.js
const productos = require("./seedProductos");
const { sincronizarImagenes } = require("./syncProductImages");

// usuarios de prueba
const usuariosDePrueba = [
    {
        nombre: "Administrador",
        email: "admin@tienda.com",
        password: "admin123",
        rol: "admin",
    },
    {
        nombre: "Cliente de Prueba",
        email: "cliente@tienda.com",
        password: "cliente123",
        rol: "cliente",
    },
];

const sembrar = async () => {
    if (!process.env.MONGODB_URI) {
        console.error(
            "Falta MONGODB_URI en backend/.env (copia .env.example a .env y llénalo).",
        );
        process.exitCode = 1;
        return;
    }

    let todoBien = false;
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Conectado a MongoDB, sembrando datos...");

        // borrar datos anteriores
        await Pedido.deleteMany({});
        await Producto.deleteMany({});
        await Usuario.deleteMany({});

        // crear productos
        await Producto.insertMany(productos);

        // crear usuarios con la contraseña encriptada
        for (const usuario of usuariosDePrueba) {
            await Usuario.create({
                ...usuario,
                password: await bcrypt.hash(usuario.password, 10),
            });
        }

        todoBien = true;
    } catch (error) {
        console.error("Error al sembrar los datos:", error.message);
        process.exitCode = 1;
    } finally {
        await mongoose.disconnect();
    }

    if (!todoBien) return;

    // asignar las fotos de uploads/ a cada producto
    try {
        await sincronizarImagenes();
    } catch (error) {
        console.error("No se pudieron asignar las fotos:", error.message);
    }

    console.log("--------------------------------------------");
    console.log(`Datos de prueba creados: ${productos.length} productos`);
    console.log("Admin:   admin@tienda.com   / admin123");
    console.log("Cliente: cliente@tienda.com / cliente123");
    console.log("--------------------------------------------");
};

sembrar();
