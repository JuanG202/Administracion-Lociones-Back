const mongoose = require("mongoose");

const movimientoCajaSchema = new mongoose.Schema(
  {
    tipo: {
      type: String,
      enum: ["ingreso", "gasto"],
      required: true
    },

    concepto: {
      type: String,
      required: true,
      trim: true
    },

    categoria: {
      type: String,
      default: "Otros"
    },

    monto: {
      type: Number,
      required: true,
      min: 0.01
    },

    metodo: {
      type: String,
      default: "Efectivo"
    },

    fecha: {
      type: String,
      required: true
    },

    usuarioNombre: {
      type: String,
      default: ""
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model(
  "MovimientoCaja",
  movimientoCajaSchema
);