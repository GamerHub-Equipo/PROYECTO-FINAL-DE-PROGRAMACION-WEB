require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const Producto = require("./models/Producto");

// Catálogo inicial: las imágenes se buscan en uploads según categoría y nombre del producto.
const imagenRespaldo = "/uploads/producto-placeholder.svg";

const carpetasCategoria = {
    Consolas: "consolas",
    Videojuegos: "videojuegos",
    "Laptops Gaming": "laptops-gaming",
    "PC Gaming": "pc-gaming",
    "Componentes para PC": "componentes-pc",
    Monitores: "monitores",
    "Periféricos Gaming": "perifericos",
    "Accesorios para Consolas": "accesorios-consolas",
    "Mobiliario Gaming": "mobiliario-gaming",
    "Realidad Virtual": "realidad-virtual",
    "Streaming y Creación de Contenido": "streaming",
    "Redes y Conectividad": "redes-conectividad",
    "Gadgets Tecnológicos": "gadgets",
};

function aSlug(texto) {
    // Convierte nombres con espacios o acentos en nombres de archivo comparables.
    return texto
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}

function resolverImagenProducto(producto) {
    const carpeta = carpetasCategoria[producto.categoria];
    const nombreArchivo = aSlug(producto.nombre);

    // Busca extensiones comunes en la carpeta de la categoría y usa un placeholder si falta la foto.
    if (carpeta) {
        for (const ext of [".jpg", ".jpeg", ".png", ".webp", ".svg"]) {
            const rutaRelativa = `/uploads/${carpeta}/${nombreArchivo}${ext}`;
            const rutaFisica = path.join(
                __dirname,
                "uploads",
                carpeta,
                `${nombreArchivo}${ext}`,
            );
            if (fs.existsSync(rutaFisica)) {
                return rutaRelativa;
            }
        }
    }
    return imagenRespaldo;
}

const productos = [
    {
        nombre: "PlayStation 5 Slim",
        marca: "Sony",
        descripcion:
            "Consola de videojuegos con SSD de 1 TB y gráficos de última generación.",
        precio: 32990,
        categoria: "Consolas",
        subcategoria: "PlayStation",
        stock: 10,
    },
    {
        nombre: "PlayStation 5 Pro",
        marca: "Sony",
        descripcion:
            "Consola de alto rendimiento con gráficos mejorados y tecnología avanzada de procesamiento.",
        precio: 49990,
        categoria: "Consolas",
        subcategoria: "PlayStation",
        stock: 5,
    },
    {
        nombre: "Xbox Series X",
        marca: "Microsoft",
        descripcion:
            "Consola con resolución 4K, almacenamiento SSD y gran potencia de procesamiento.",
        precio: 35990,
        categoria: "Consolas",
        subcategoria: "Xbox",
        stock: 8,
    },
    {
        nombre: "Xbox Series S",
        marca: "Microsoft",
        descripcion:
            "Consola compacta y totalmente digital para disfrutar videojuegos de nueva generación.",
        precio: 19990,
        categoria: "Consolas",
        subcategoria: "Xbox",
        stock: 12,
    },
    {
        nombre: "Nintendo Switch OLED",
        marca: "Nintendo",
        descripcion:
            "Consola híbrida portátil con pantalla OLED de 7 pulgadas.",
        precio: 21990,
        categoria: "Consolas",
        subcategoria: "Nintendo Switch",
        stock: 9,
    },

    {
        nombre: "EA Sports FC 26",
        marca: "EA Sports",
        descripcion:
            "Videojuego de fútbol con clubes, competiciones y modos de juego individuales y multijugador.",
        precio: 3490,
        categoria: "Videojuegos",
        subcategoria: "Deportes",
        stock: 15,
    },
    {
        nombre: "Grand Theft Auto V",
        marca: "Rockstar Games",
        descripcion:
            "Videojuego de mundo abierto con exploración, misiones y una historia de acción.",
        precio: 2490,
        categoria: "Videojuegos",
        subcategoria: "Mundo abierto",
        stock: 12,
    },
    {
        nombre: "Minecraft",
        marca: "Mojang Studios",
        descripcion:
            "Videojuego de construcción y exploración donde los jugadores pueden crear sus propios mundos.",
        precio: 1990,
        categoria: "Videojuegos",
        subcategoria: "Aventura y construcción",
        stock: 20,
    },
    {
        nombre: "Mortal Kombat 1",
        marca: "Warner Bros. Games",
        descripcion:
            "Videojuego de lucha con personajes, combates y modos de juego variados.",
        precio: 2990,
        categoria: "Videojuegos",
        subcategoria: "Lucha",
        stock: 10,
    },
    {
        nombre: "Resident Evil 4 Remake",
        marca: "Capcom",
        descripcion:
            "Videojuego de terror y supervivencia con gráficos modernos y una historia de acción.",
        precio: 3290,
        categoria: "Videojuegos",
        subcategoria: "Terror",
        stock: 7,
    },

    {
        nombre: "ASUS ROG Strix G16",
        marca: "ASUS",
        descripcion:
            "Laptop gaming con procesador Intel Core, gráficos dedicados y pantalla de alta frecuencia.",
        precio: 89990,
        categoria: "Laptops Gaming",
        subcategoria: "ASUS ROG",
        stock: 5,
    },
    {
        nombre: "Lenovo Legion 5",
        marca: "Lenovo",
        descripcion:
            "Laptop para videojuegos con procesador AMD Ryzen, gráficos dedicados y pantalla de alta resolución.",
        precio: 79990,
        categoria: "Laptops Gaming",
        subcategoria: "Lenovo Legion",
        stock: 4,
    },
    {
        nombre: "Acer Predator Helios Neo 16",
        marca: "Acer",
        descripcion:
            "Laptop gaming con alto rendimiento, refrigeración avanzada y pantalla de 16 pulgadas.",
        precio: 84990,
        categoria: "Laptops Gaming",
        subcategoria: "Acer Predator",
        stock: 3,
    },
    {
        nombre: "MSI Katana 15",
        marca: "MSI",
        descripcion:
            "Laptop gaming con gráficos dedicados y diseño orientado al rendimiento.",
        precio: 74990,
        categoria: "Laptops Gaming",
        subcategoria: "MSI Gaming",
        stock: 6,
    },
    {
        nombre: "HP OMEN 16",
        marca: "HP",
        descripcion:
            "Laptop gaming con pantalla de alta frecuencia y hardware diseñado para juegos exigentes.",
        precio: 94990,
        categoria: "Laptops Gaming",
        subcategoria: "HP OMEN",
        stock: 4,
    },

    {
        nombre: "PC Gaming RGB Ryzen 5",
        marca: "GamerHub Custom",
        descripcion:
            "Computadora con Ryzen 5, 16 GB RAM, SSD de 512 GB y gráficos dedicados.",
        precio: 45990,
        categoria: "PC Gaming",
        subcategoria: "PC intermedia",
        stock: 4,
    },
    {
        nombre: "PC Gaming Ryzen 7",
        marca: "GamerHub Custom",
        descripcion:
            "Computadora con Ryzen 7, 32 GB RAM, SSD de 1 TB y tarjeta gráfica dedicada.",
        precio: 69990,
        categoria: "PC Gaming",
        subcategoria: "PC avanzada",
        stock: 3,
    },
    {
        nombre: "PC Gaming Intel Core i5",
        marca: "GamerHub Custom",
        descripcion:
            "Equipo con Intel Core i5, 16 GB RAM y almacenamiento SSD para juegos y multitarea.",
        precio: 49990,
        categoria: "PC Gaming",
        subcategoria: "PC intermedia",
        stock: 5,
    },
    {
        nombre: "PC Gaming RTX 4070",
        marca: "GamerHub Custom",
        descripcion:
            "Computadora de alto rendimiento con RTX 4070, 32 GB RAM y refrigeración líquida.",
        precio: 99990,
        categoria: "PC Gaming",
        subcategoria: "PC profesional",
        stock: 2,
    },
    {
        nombre: "PC Gaming White Edition",
        marca: "GamerHub Custom",
        descripcion:
            "Computadora personalizada con gabinete blanco, iluminación RGB, Ryzen 5 y 16 GB RAM.",
        precio: 54990,
        categoria: "PC Gaming",
        subcategoria: "PC personalizada",
        stock: 3,
    },

    {
        nombre: "GeForce RTX 4060 8GB",
        marca: "ASUS",
        descripcion:
            "Tarjeta gráfica para videojuegos con tecnología de trazado de rayos y DLSS.",
        precio: 21990,
        categoria: "Componentes para PC",
        subcategoria: "Tarjetas gráficas",
        stock: 7,
    },
    {
        nombre: "Ryzen 7 5700X",
        marca: "AMD",
        descripcion:
            "Procesador de 8 núcleos y 16 hilos para gaming y productividad.",
        precio: 11990,
        categoria: "Componentes para PC",
        subcategoria: "Procesadores",
        stock: 10,
    },
    {
        nombre: "Kingston Fury Beast 16GB DDR4",
        marca: "Kingston",
        descripcion:
            "Memoria RAM de 16 GB diseñada para mejorar el rendimiento del equipo.",
        precio: 2990,
        categoria: "Componentes para PC",
        subcategoria: "Memorias RAM",
        stock: 20,
    },
    {
        nombre: "Samsung 990 EVO 1TB",
        marca: "Samsung",
        descripcion:
            "Unidad SSD NVMe de 1 TB para almacenamiento rápido y eficiente.",
        precio: 6990,
        categoria: "Componentes para PC",
        subcategoria: "Discos SSD",
        stock: 12,
    },
    {
        nombre: "MSI B550 Gaming Plus",
        marca: "MSI",
        descripcion:
            "Placa base compatible con procesadores AMD Ryzen y memoria DDR4.",
        precio: 8990,
        categoria: "Componentes para PC",
        subcategoria: "Placas base",
        stock: 6,
    },

    {
        nombre: 'Samsung Odyssey G5 27"',
        marca: "Samsung",
        descripcion:
            "Monitor curvo de 27 pulgadas con resolución QHD y frecuencia de 144 Hz.",
        precio: 15990,
        categoria: "Monitores",
        subcategoria: "Monitores curvos",
        stock: 6,
    },
    {
        nombre: 'LG UltraGear 24"',
        marca: "LG",
        descripcion:
            "Monitor gaming Full HD con frecuencia de actualización de 144 Hz.",
        precio: 10990,
        categoria: "Monitores",
        subcategoria: "Full HD",
        stock: 8,
    },
    {
        nombre: "ASUS TUF Gaming VG27AQ",
        marca: "ASUS",
        descripcion:
            "Monitor QHD de 27 pulgadas con alta frecuencia de actualización y tecnología Adaptive Sync.",
        precio: 19990,
        categoria: "Monitores",
        subcategoria: "QHD",
        stock: 5,
    },
    {
        nombre: "Gigabyte M32U",
        marca: "Gigabyte",
        descripcion:
            "Monitor gaming 4K de 32 pulgadas con alta calidad de imagen.",
        precio: 34990,
        categoria: "Monitores",
        subcategoria: "4K",
        stock: 3,
    },
    {
        nombre: 'Xiaomi Curved Gaming Monitor 34"',
        marca: "Xiaomi",
        descripcion:
            "Monitor ultrawide curvo de 34 pulgadas para videojuegos y productividad.",
        precio: 24990,
        categoria: "Monitores",
        subcategoria: "Ultrawide",
        stock: 4,
    },

    {
        nombre: "Logitech G502 HERO",
        marca: "Logitech",
        descripcion:
            "Mouse gaming con sensor de alta precisión y botones programables.",
        precio: 2490,
        categoria: "Periféricos Gaming",
        subcategoria: "Mouse gaming",
        stock: 18,
    },
    {
        nombre: "HyperX Cloud II",
        marca: "HyperX",
        descripcion:
            "Auriculares gaming con sonido envolvente y micrófono desmontable.",
        precio: 4990,
        categoria: "Periféricos Gaming",
        subcategoria: "Auriculares gaming",
        stock: 12,
    },
    {
        nombre: "Redragon Kumara K552",
        marca: "Redragon",
        descripcion: "Teclado mecánico compacto con iluminación RGB.",
        precio: 2290,
        categoria: "Periféricos Gaming",
        subcategoria: "Teclados mecánicos",
        stock: 14,
    },
    {
        nombre: "Razer DeathAdder V3",
        marca: "Razer",
        descripcion:
            "Mouse ergonómico para gaming con sensor óptico de alta precisión.",
        precio: 4990,
        categoria: "Periféricos Gaming",
        subcategoria: "Mouse gaming",
        stock: 9,
    },
    {
        nombre: "Logitech G Pro X",
        marca: "Logitech",
        descripcion:
            "Auriculares gaming con micrófono desmontable y sonido de alta calidad.",
        precio: 6990,
        categoria: "Periféricos Gaming",
        subcategoria: "Auriculares gaming",
        stock: 7,
    },

    {
        nombre: "DualSense Wireless Controller",
        marca: "Sony",
        descripcion:
            "Control inalámbrico para PlayStation 5 con respuesta háptica y gatillos adaptativos.",
        precio: 4490,
        categoria: "Accesorios para Consolas",
        subcategoria: "Controles",
        stock: 15,
    },
    {
        nombre: "Xbox Wireless Controller",
        marca: "Microsoft",
        descripcion: "Control inalámbrico compatible con Xbox y PC.",
        precio: 3990,
        categoria: "Accesorios para Consolas",
        subcategoria: "Controles",
        stock: 12,
    },
    {
        nombre: "DualSense Charging Station",
        marca: "Sony",
        descripcion: "Base de carga para controles DualSense de PlayStation 5.",
        precio: 2990,
        categoria: "Accesorios para Consolas",
        subcategoria: "Bases de carga",
        stock: 8,
    },
    {
        nombre: "Nintendo Switch Carrying Case",
        marca: "Nintendo",
        descripcion:
            "Estuche protector para transportar y guardar Nintendo Switch.",
        precio: 1490,
        categoria: "Accesorios para Consolas",
        subcategoria: "Estuches",
        stock: 10,
    },
    {
        nombre: "Xbox Rechargeable Battery",
        marca: "Microsoft",
        descripcion: "Batería recargable para controles inalámbricos Xbox.",
        precio: 1990,
        categoria: "Accesorios para Consolas",
        subcategoria: "Baterías",
        stock: 9,
    },

    {
        nombre: "Cougar Armor One",
        marca: "Cougar",
        descripcion:
            "Silla gaming ergonómica con respaldo reclinable y apoyabrazos ajustables.",
        precio: 12990,
        categoria: "Mobiliario Gaming",
        subcategoria: "Sillas gaming",
        stock: 5,
    },
    {
        nombre: "Secretlab TITAN Evo",
        marca: "Secretlab",
        descripcion:
            "Silla gaming premium con soporte lumbar ajustable y materiales de alta calidad.",
        precio: 29990,
        categoria: "Mobiliario Gaming",
        subcategoria: "Sillas gaming",
        stock: 2,
    },
    {
        nombre: "Escritorio Gaming RGB",
        marca: "GamerHub",
        descripcion:
            "Escritorio para gaming con superficie amplia y luces RGB decorativas.",
        precio: 9990,
        categoria: "Mobiliario Gaming",
        subcategoria: "Escritorios gaming",
        stock: 4,
    },
    {
        nombre: "Monitor Arm Dual",
        marca: "North Bayou",
        descripcion:
            "Soporte articulado para instalar dos monitores y ajustar su posición.",
        precio: 3490,
        categoria: "Mobiliario Gaming",
        subcategoria: "Soportes para monitores",
        stock: 8,
    },
    {
        nombre: "RGB LED Strip 5M",
        marca: "Govee",
        descripcion:
            "Tira de iluminación LED para personalizar espacios y configuraciones gaming.",
        precio: 1990,
        categoria: "Mobiliario Gaming",
        subcategoria: "Luces LED",
        stock: 20,
    },

    {
        nombre: "Meta Quest 3 128GB",
        marca: "Meta",
        descripcion:
            "Visor de realidad virtual y mixta con controles inalámbricos y experiencias inmersivas.",
        precio: 29990,
        categoria: "Realidad Virtual",
        subcategoria: "Visores VR",
        stock: 4,
    },
    {
        nombre: "Meta Quest 3S",
        marca: "Meta",
        descripcion:
            "Visor de realidad virtual diseñado para videojuegos y entretenimiento inmersivo.",
        precio: 21990,
        categoria: "Realidad Virtual",
        subcategoria: "Visores VR",
        stock: 5,
    },
    {
        nombre: "Meta Quest Touch Plus",
        marca: "Meta",
        descripcion:
            "Controles inalámbricos para interactuar con juegos y aplicaciones de realidad virtual.",
        precio: 5990,
        categoria: "Realidad Virtual",
        subcategoria: "Controles VR",
        stock: 7,
    },
    {
        nombre: "Meta Quest Carrying Case",
        marca: "Meta",
        descripcion:
            "Estuche protector para transportar visores y accesorios de realidad virtual.",
        precio: 3490,
        categoria: "Realidad Virtual",
        subcategoria: "Accesorios VR",
        stock: 6,
    },
    {
        nombre: "VR Facial Interface",
        marca: "Meta",
        descripcion:
            "Accesorio de reemplazo para mejorar el ajuste y comodidad del visor VR.",
        precio: 1990,
        categoria: "Realidad Virtual",
        subcategoria: "Accesorios VR",
        stock: 8,
    },

    {
        nombre: "Blue Yeti USB",
        marca: "Blue",
        descripcion:
            "Micrófono USB para streaming, grabaciones y creación de contenido.",
        precio: 6990,
        categoria: "Streaming y Creación de Contenido",
        subcategoria: "Micrófonos profesionales",
        stock: 9,
    },
    {
        nombre: "Elgato Stream Deck MK.2",
        marca: "Elgato",
        descripcion:
            "Controlador con teclas programables para gestionar transmisiones y aplicaciones.",
        precio: 8990,
        categoria: "Streaming y Creación de Contenido",
        subcategoria: "Stream Deck",
        stock: 5,
    },
    {
        nombre: "Logitech C920 HD Pro",
        marca: "Logitech",
        descripcion:
            "Cámara web Full HD para videollamadas y transmisiones en vivo.",
        precio: 4990,
        categoria: "Streaming y Creación de Contenido",
        subcategoria: "Cámaras",
        stock: 10,
    },
    {
        nombre: "Elgato HD60 X",
        marca: "Elgato",
        descripcion:
            "Capturadora de video para transmitir y grabar contenido desde consolas y computadoras.",
        precio: 10990,
        categoria: "Streaming y Creación de Contenido",
        subcategoria: "Capturadoras",
        stock: 4,
    },
    {
        nombre: "Neewer Ring Light",
        marca: "Neewer",
        descripcion:
            "Aro de luz LED para mejorar la iluminación de transmisiones y grabaciones.",
        precio: 2490,
        categoria: "Streaming y Creación de Contenido",
        subcategoria: "Iluminación",
        stock: 12,
    },

    {
        nombre: "TP-Link Archer AX55",
        marca: "TP-Link",
        descripcion:
            "Router Wi-Fi 6 de doble banda para conexiones rápidas y estables.",
        precio: 5990,
        categoria: "Redes y Conectividad",
        subcategoria: "Routers gaming",
        stock: 7,
    },
    {
        nombre: "TP-Link Archer AXE75",
        marca: "TP-Link",
        descripcion:
            "Router Wi-Fi 6E de alto rendimiento con conectividad de tres bandas.",
        precio: 9990,
        categoria: "Redes y Conectividad",
        subcategoria: "Routers gaming",
        stock: 4,
    },
    {
        nombre: "TP-Link USB Bluetooth 5.0",
        marca: "TP-Link",
        descripcion:
            "Adaptador Bluetooth USB para conectar periféricos inalámbricos a una computadora.",
        precio: 990,
        categoria: "Redes y Conectividad",
        subcategoria: "Adaptadores Bluetooth",
        stock: 20,
    },
    {
        nombre: "Cable Ethernet Cat 6 10M",
        marca: "UGREEN",
        descripcion:
            "Cable de red de 10 metros para conexiones por cable estables.",
        precio: 790,
        categoria: "Redes y Conectividad",
        subcategoria: "Cables Ethernet",
        stock: 25,
    },
    {
        nombre: "TP-Link RE505X",
        marca: "TP-Link",
        descripcion:
            "Repetidor Wi-Fi 6 para ampliar la cobertura de la red inalámbrica.",
        precio: 3990,
        categoria: "Redes y Conectividad",
        subcategoria: "Repetidores Wi-Fi",
        stock: 8,
    },

    {
        nombre: "JBL Flip 6",
        marca: "JBL",
        descripcion:
            "Bocina Bluetooth portátil resistente al agua con sonido potente.",
        precio: 4990,
        categoria: "Gadgets Tecnológicos",
        subcategoria: "Bocinas Bluetooth",
        stock: 11,
    },
    {
        nombre: "Samsung Galaxy Watch 7",
        marca: "Samsung",
        descripcion:
            "Reloj inteligente con seguimiento de actividad física y funciones de conectividad.",
        precio: 12990,
        categoria: "Gadgets Tecnológicos",
        subcategoria: "Smartwatches",
        stock: 6,
    },
    {
        nombre: "Anker PowerCore 20000",
        marca: "Anker",
        descripcion:
            "Batería portátil de 20,000 mAh para cargar dispositivos móviles.",
        precio: 2990,
        categoria: "Gadgets Tecnológicos",
        subcategoria: "Power banks",
        stock: 15,
    },
    {
        nombre: "Xiaomi Mi Smart LED Bulb",
        marca: "Xiaomi",
        descripcion:
            "Bombilla inteligente con control desde una aplicación y diferentes opciones de iluminación.",
        precio: 1290,
        categoria: "Gadgets Tecnológicos",
        subcategoria: "Luces inteligentes",
        stock: 18,
    },
    {
        nombre: "Anker Soundcore Liberty 4 NC",
        marca: "Anker",
        descripcion:
            "Audífonos inalámbricos con cancelación activa de ruido y conectividad Bluetooth.",
        precio: 4490,
        categoria: "Gadgets Tecnológicos",
        subcategoria: "Audífonos inalámbricos",
        stock: 9,
    },
].map((producto) => ({
    ...producto,
    imagen: resolverImagenProducto(producto),
}));

async function seedProductos() {
    if (!process.env.MONGODB_URI) {
        throw new Error(
            "Configura MONGODB_URI en backend/.env antes de cargar los productos",
        );
    }

    await mongoose.connect(process.env.MONGODB_URI);
    let insertados = 0;
    let actualizados = 0;

    // Inserta productos nuevos; en los existentes actualiza la imagen y completa otros campos vacíos.
    for (const producto of productos) {
        const existente = await Producto.findOne({
            nombre: producto.nombre,
            categoria: producto.categoria,
        });

        if (existente) {
            const camposActualizar = { imagen: producto.imagen };
            ["marca", "descripcion", "subcategoria", "precio", "stock"].forEach(
                (campo) => {
                    if (
                        existente[campo] === undefined ||
                        existente[campo] === null ||
                        existente[campo] === ""
                    ) {
                        camposActualizar[campo] = producto[campo];
                    }
                },
            );
            await Producto.updateOne(
                { _id: existente._id },
                { $set: camposActualizar },
            );
            actualizados += 1;
            continue;
        }

        await Producto.create(producto);
        insertados += 1;
    }

    await mongoose.disconnect();
    console.log(
        `Seed de productos completado: ${insertados} insertados, ${actualizados} actualizados.`,
    );
}

if (require.main === module) {
    seedProductos().catch(async (error) => {
        console.error("No se pudieron cargar los productos:", error);
        await mongoose.disconnect();
        process.exitCode = 1;
    });
}

module.exports = productos;
