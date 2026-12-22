const express = require("express");

const router = express.Router();

const {
  listarMovimientos,
  crearMovimiento,
  actualizarMovimiento,
  eliminarMovimiento
} = require("../controllers/cajaController");

const verificarToken = require("../middlewares/authMiddleware");

// Todas las rutas requieren autenticación
router.use(verificarToken);

// Consultar movimientos
router.get("/", listarMovimientos);

// Crear movimiento
router.post("/", crearMovimiento);

// Actualizar movimiento
router.put("/:id", actualizarMovimiento);

// Eliminar movimiento
router.delete("/:id", eliminarMovimiento);

module.exports = router;