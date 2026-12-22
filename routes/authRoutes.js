const express = require("express");

const router = express.Router();

const {
  registrarUsuario,
  iniciarSesion,
  obtenerUsuarioActual
} = require("../controllers/authController");

const verificarToken = require("../middlewares/authMiddleware");

// Registrar usuario
router.post("/registro", registrarUsuario);

// Iniciar sesión
router.post("/login", iniciarSesion);

// Consultar usuario autenticado
router.get("/me", verificarToken, obtenerUsuarioActual);

module.exports = router;