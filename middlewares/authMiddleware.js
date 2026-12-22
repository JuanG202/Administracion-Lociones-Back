const jwt = require("jsonwebtoken");
const Usuario = require("../models/Usuario");

// VERIFICAR TOKEN JWT
const verificarToken = async (req, res, next) => {
  try {

    // Obtener encabezado de autorización
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        mensaje: "No se proporcionó un token de autenticación"
      });
    }

    // Extraer token
    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        mensaje: "Token no proporcionado"
      });
    }

    // Verificar firma y vencimiento
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET
    );

    // Buscar usuario en MongoDB
    const usuario = await Usuario.findById(decoded.id)
      .select("-password");

    if (!usuario) {
      return res.status(401).json({
        mensaje: "Usuario no encontrado"
      });
    }

    // Verificar estado
    if (!usuario.activo) {
      return res.status(403).json({
        mensaje: "Tu cuenta está desactivada"
      });
    }

    // Guardar usuario autenticado
    req.usuario = usuario;

    // Continuar a la siguiente función
    next();

  } catch (error) {

    if (
      error.name === "JsonWebTokenError" ||
      error.name === "TokenExpiredError" ||
      error.name === "NotBeforeError"
    ) {
      return res.status(401).json({
        mensaje: "Token inválido o expirado"
      });
    }

    console.error("Error verificando token:", error);

    return res.status(500).json({
      mensaje: "Error interno al verificar autenticación"
    });
  }
};

module.exports = verificarToken;