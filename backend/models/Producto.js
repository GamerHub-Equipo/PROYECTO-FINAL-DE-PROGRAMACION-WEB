const mongoose = require('mongoose');

// Define los datos que se validan y almacenan para cada artículo del catálogo.
const productoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: [true, 'El nombre es obligatorio'],
    trim: true
  },
  marca: {
    type: String,
    required: [true, 'La marca es obligatoria'],
    trim: true
  },
  descripcion: {
    type: String,
    required: [true, 'La descripción es obligatoria'],
    trim: true
  },
  categoria: {
    type: String,
    required: [true, 'La categoría es obligatoria'],
    trim: true
  },
  subcategoria: {
    type: String,
    required: [true, 'La subcategoría es obligatoria'],
    trim: true
  },
  precio: {
    type: Number,
    required: [true, 'El precio es obligatorio'],
    min: [Number.EPSILON, 'El precio debe ser mayor que 0']
  },
  stock: {
    type: Number,
    required: [true, 'El stock es obligatorio'],
    min: [0, 'El stock no puede ser negativo'],
    validate: {
      validator: Number.isInteger,
      message: 'El stock debe ser un número entero'
    }
  },
  imagen: {
    type: String,
    required: [true, 'La imagen es obligatoria']
  }
}, { timestamps: true });

module.exports = mongoose.model('Producto', productoSchema);
