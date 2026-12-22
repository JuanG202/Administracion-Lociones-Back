const mongoose = require("mongoose");

const notaSchema = new mongoose.Schema(
  {
    cliente: {
      type: String,
      required: true,
      trim: true
    },

    tipoGenero: {
      type: String,
      enum: ["caballero", "dama", "premium"],
      default: "caballero"
    },

    locion: {
      type: String,
      required: true,
      trim: true
    },

    cantidad: {
      type: Number,
      required: true,
      min: 1,
      default: 1
    },

    detalle: {
      type: String,
      default: "",
      trim: true
    },

    estado: {
      type: String,
      enum: ["Pendiente", "Registrada"],
      default: "Pendiente"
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

module.exports = mongoose.model("Nota", notaSchema);