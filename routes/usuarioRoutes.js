const express = require("express");
const router = express.Router();

const {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} = require("../controllers/usuarioController");

const verificarToken = require("../middlewares/authMiddleware");

// Verificar que el usuario sea administrador
const soloAdmin = (req, res, next) => {
  if (!req.usuario || req.usuario.rol !== "admin") {
    return res.status(403).json({
      mensaje: "Acceso denegado. Solo administradores."
    });
  }

  next();
};

// Proteger todas las rutas
router.use(verificarToken);
router.use(soloAdmin);

// Listar usuarios
router.get("/", listarUsuarios);

// Crear usuario
router.post("/", crearUsuario);

// Actualizar usuario
router.put("/:id", actualizarUsuario);

// Eliminar usuario
router.delete("/:id", eliminarUsuario);

module.exports = router;