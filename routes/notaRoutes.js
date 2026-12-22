const express = require("express");

const router = express.Router();

const {
  listarNotas,
  crearNota,
  actualizarNota,
  eliminarNota
} = require("../controllers/notaController");

const verificarToken = require("../middlewares/authMiddleware");

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Consultar notas
router.get("/", listarNotas);

// Crear nota
router.post("/", crearNota);

// Actualizar nota
router.put("/:id", actualizarNota);

// Eliminar nota
router.delete("/:id", eliminarNota);

module.exports = router;