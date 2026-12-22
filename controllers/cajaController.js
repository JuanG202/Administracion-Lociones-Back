const MovimientoCaja = require("../models/MovimientoCaja");
const mongoose = require("mongoose");

// CONSULTAR MOVIMIENTOS
const listarMovimientos = async (req, res) => {
  try {
    const movimientos = await MovimientoCaja.find()
      .sort({ createdAt: 1 });

    return res.status(200).json(movimientos);

  } catch (error) {
    console.error("Error al listar movimientos:", error);

    return res.status(500).json({
      mensaje: "Error al consultar los movimientos"
    });
  }
};

// CREAR MOVIMIENTO
const crearMovimiento = async (req, res) => {
  try {
    const {
      tipo,
      concepto,
      categoria,
      monto,
      metodo,
      fecha,
      usuarioNombre
    } = req.body;

    if (!["ingreso", "gasto"].includes(tipo)) {
      return res.status(400).json({
        mensaje: "El tipo debe ser ingreso o gasto"
      });
    }

    if (typeof concepto !== "string" || !concepto.trim()) {
      return res.status(400).json({
        mensaje: "El concepto es obligatorio"
      });
    }

    if (
      typeof monto !== "number" ||
      !Number.isFinite(monto) ||
      monto <= 0
    ) {
      return res.status(400).json({
        mensaje: "El monto debe ser mayor a cero"
      });
    }

    const nuevoMovimiento = await MovimientoCaja.create({
      tipo,
      concepto: concepto.trim(),
      categoria: categoria || "Otros",
      monto,
      metodo: metodo || "Efectivo",
      fecha: fecha || new Date().toISOString().slice(0, 10),
      usuarioNombre: req.usuario.nombre || req.usuario.usuario
    });

    return res.status(201).json({
      mensaje: "Movimiento registrado correctamente",
      movimiento: nuevoMovimiento
    });

  } catch (error) {
    console.error("Error al crear movimiento:", error);

    return res.status(500).json({
      mensaje: "Error al registrar el movimiento"
    });
  }
};

// ACTUALIZAR MOVIMIENTO
const actualizarMovimiento = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de movimiento inválido"
      });
    }

    const camposPermitidos = [
      "tipo",
      "concepto",
      "categoria",
      "monto",
      "metodo",
      "fecha"
    ];

    const cambios = {};

    for (const campo of camposPermitidos) {
      if (req.body[campo] !== undefined) {
        cambios[campo] = req.body[campo];
      }
    }

    const movimiento = await MovimientoCaja.findByIdAndUpdate(
      id,
      cambios,
      {
        new: true,
        runValidators: true
      }
    );

    if (!movimiento) {
      return res.status(404).json({
        mensaje: "Movimiento no encontrado"
      });
    }

    return res.status(200).json({
      mensaje: "Movimiento actualizado correctamente",
      movimiento
    });

  } catch (error) {
    console.error("Error al actualizar movimiento:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        mensaje: error.message
      });
    }

    return res.status(500).json({
      mensaje: "Error al actualizar el movimiento"
    });
  }
};

// ELIMINAR MOVIMIENTO
const eliminarMovimiento = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de movimiento inválido"
      });
    }

    const movimiento = await MovimientoCaja.findByIdAndDelete(id);

    if (!movimiento) {
      return res.status(404).json({
        mensaje: "Movimiento no encontrado"
      });
    }

    return res.status(200).json({
      mensaje: "Movimiento eliminado correctamente"
    });

  } catch (error) {
    console.error("Error al eliminar movimiento:", error);

    return res.status(500).json({
      mensaje: "Error al eliminar el movimiento"
    });
  }
};

module.exports = {
  listarMovimientos,
  crearMovimiento,
  actualizarMovimiento,
  eliminarMovimiento
};