const Usuario = require("../models/Usuario");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// REGISTRAR USUARIO
const registrarUsuario = async (req, res) => {
  try {
    const { usuario, password, nombre } = req.body;

    if (
      typeof usuario !== "string" ||
      typeof password !== "string" ||
      typeof nombre !== "string" ||
      !usuario.trim() ||
      !nombre.trim() ||
      password.length < 8
    ) {
      return res.status(400).json({
        mensaje: "Ingresa nombre, usuario y una contraseña de mínimo 8 caracteres"
      });
    }

    const usuarioNormalizado = usuario.trim().toLowerCase();

    const existe = await Usuario.findOne({
      usuario: usuarioNormalizado
    });

    if (existe) {
      return res.status(409).json({
        mensaje: "El usuario ya existe"
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const nuevoUsuario = new Usuario({
      usuario: usuarioNormalizado,
      password: passwordHash,
      nombre: nombre.trim(),
      rol: "usuario"
    });

    await nuevoUsuario.save();

    res.status(201).json({
      mensaje: "Usuario registrado correctamente",
      usuario: {
        id: nuevoUsuario._id,
        usuario: nuevoUsuario.usuario,
        nombre: nuevoUsuario.nombre,
        rol: nuevoUsuario.rol
      }
    });

  } catch (error) {
    console.error("Error al registrar usuario:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "El usuario ya existe"
      });
    }

    res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};


// INICIAR SESIÓN
const iniciarSesion = async (req, res) => {
  try {
    const { usuario, password } = req.body;

    if (
      typeof usuario !== "string" ||
      typeof password !== "string" ||
      !usuario.trim() ||
      !password
    ) {
      return res.status(400).json({
        mensaje: "Usuario y contraseña son obligatorios"
      });
    }

    const usuarioEncontrado = await Usuario
      .findOne({
        usuario: usuario.trim().toLowerCase()
      })
      .select("+password");

    if (!usuarioEncontrado) {
      return res.status(401).json({
        mensaje: "Usuario o contraseña incorrectos"
      });
    }

    if (!usuarioEncontrado.activo) {
      return res.status(403).json({
        mensaje: "La cuenta está deshabilitada"
      });
    }

    const passwordValida = await bcrypt.compare(
      password,
      usuarioEncontrado.password
    );

    if (!passwordValida) {
      return res.status(401).json({
        mensaje: "Usuario o contraseña incorrectos"
      });
    }

    const token = jwt.sign(
      {
        id: usuarioEncontrado._id,
        rol: usuarioEncontrado.rol
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "8h"
      }
    );

    res.status(200).json({
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuarioEncontrado._id,
        usuario: usuarioEncontrado.usuario,
        nombre: usuarioEncontrado.nombre,
        rol: usuarioEncontrado.rol
      }
    });

  } catch (error) {
    console.error("Error al iniciar sesión:", error);

    res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};


// OBTENER USUARIO AUTENTICADO
const obtenerUsuarioActual = async (req, res) => {
  try {
    const usuario = req.usuario;

    return res.status(200).json({
      usuario: {
        id: usuario._id,
        usuario: usuario.usuario,
        nombre: usuario.nombre,
        rol: usuario.rol,
        activo: usuario.activo
      }
    });

  } catch (error) {
    console.error("Error al consultar usuario:", error);

    return res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};

module.exports = {
  registrarUsuario,
  iniciarSesion,
  obtenerUsuarioActual
};