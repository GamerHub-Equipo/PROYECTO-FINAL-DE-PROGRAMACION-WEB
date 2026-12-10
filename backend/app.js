// app.js
// OJO: este es el app.js base, cada quien agrega aqui sus rutas
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const path = require("path");

const authRoutes = require("./routes/authRoutes");
const productoRoutes = require("./routes/productoRoutes");
const pedidoRoutes = require("./routes/pedidosRoutes"); // area 3

const app = express();

app.use(cors());
app.use(express.json());

// para ver las fotos en el navegador
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/auth", authRoutes);
app.use("/productos", productoRoutes);
app.use("/pedidos", pedidoRoutes);

const PORT = process.env.PORT || 3000;

mongoose
    .connect(process.env.MONGODB_URI)
    .then(() => {
        console.log("Conectado a MongoDB");
        app.listen(PORT, () =>
            console.log("Servidor en http://localhost:" + PORT),
        );
    })
    .catch((error) => {
        console.error("No se pudo conectar a MongoDB:", error.message);
    });
