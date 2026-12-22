const Nota = require("../models/Nota");
const mongoose = require("mongoose");

// CONSULTAR TODAS LAS NOTAS
const listarNotas = async (req, res) => {
  try {
    const notas = await Nota.find()
      .sort({ createdAt: 1 });

    return res.status(200).json(notas);

  } catch (error) {
    console.error("Error al listar notas:", error);

    return res.status(500).json({
      mensaje: "Error al consultar las notas"
    });
  }
};

// CREAR NOTA
const crearNota = async (req, res) => {
  try {
    const {
      cliente,
      tipoGenero,
      locion,
      cantidad,
      detalle,
      estado,
      fecha,
      usuarioNombre
    } = req.body;

    if (
      typeof cliente !== "string" ||
      !cliente.trim() ||
      typeof locion !== "string" ||
      !locion.trim()
    ) {
      return res.status(400).json({
        mensaje: "Cliente y loción son obligatorios"
      });
    }

    const nuevaNota = await Nota.create({
      cliente: cliente.trim(),
      tipoGenero: tipoGenero || "caballero",
      locion: locion.trim(),
      cantidad: cantidad || 1,
      detalle: detalle || "",
      estado: estado || "Pendiente",
      fecha: fecha || new Date().toISOString().slice(0, 10),
      usuarioNombre: usuarioNombre || ""
    });

    return res.status(201).json({
      mensaje: "Nota registrada correctamente",
      nota: nuevaNota
    });

  } catch (error) {
    console.error("Error al crear nota:", error);

    return res.status(500).json({
      mensaje: "Error al registrar la nota"
    });
  }
};

// ACTUALIZAR NOTA
const actualizarNota = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de nota inválido"
      });
    }

    const camposPermitidos = [
      "cliente",
      "tipoGenero",
      "locion",
      "cantidad",
      "detalle",
      "estado",
      "fecha",
      "usuarioNombre"
    ];

    const cambios = {};

    for (const campo of camposPermitidos) {
      if (req.body[campo] !== undefined) {
        cambios[campo] = req.body[campo];
      }
    }

    const nota = await Nota.findByIdAndUpdate(
      id,
      cambios,
      {
        new: true,
        runValidators: true
      }
    );

    if (!nota) {
      return res.status(404).json({
        mensaje: "Nota no encontrada"
      });
    }

    return res.status(200).json({
      mensaje: "Nota actualizada correctamente",
      nota
    });

  } catch (error) {
    console.error("Error al actualizar nota:", error);

    return res.status(500).json({
      mensaje: "Error al actualizar la nota"
    });
  }
};

// ELIMINAR NOTA
const eliminarNota = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de nota inválido"
      });
    }

    const nota = await Nota.findByIdAndDelete(id);

    if (!nota) {
      return res.status(404).json({
        mensaje: "Nota no encontrada"
      });
    }

    return res.status(200).json({
      mensaje: "Nota eliminada correctamente"
    });

  } catch (error) {
    console.error("Error al eliminar nota:", error);

    return res.status(500).json({
      mensaje: "Error al eliminar la nota"
    });
  }
};

module.exports = {
  listarNotas,
  crearNota,
  actualizarNota,
  eliminarNota
};