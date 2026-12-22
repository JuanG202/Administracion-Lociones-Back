const Usuario = require("../models/Usuario");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// LISTAR USUARIOS
const listarUsuarios = async (req, res) => {
  try {
    const usuarios = await Usuario.find()
      .select("-password")
      .sort({ createdAt: -1 });

    res.status(200).json(usuarios);

  } catch (error) {
    console.error("Error al listar usuarios:", error);

    res.status(500).json({
      mensaje: "Error al consultar usuarios"
    });
  }
};

// CREAR USUARIO
const crearUsuario = async (req, res) => {
  try {
    const { nombre, usuario, password, rol, activo } = req.body;

    if (
      typeof nombre !== "string" ||
      typeof usuario !== "string" ||
      typeof password !== "string" ||
      !nombre.trim() ||
      !usuario.trim() ||
      password.length < 8
    ) {
      return res.status(400).json({
        mensaje: "Nombre, usuario y contraseña de mínimo 8 caracteres son obligatorios"
      });
    }

    if (rol !== undefined && !["admin", "usuario"].includes(rol)) {
      return res.status(400).json({
        mensaje: "Rol inválido"
      });
    }

    if (activo !== undefined && typeof activo !== "boolean") {
      return res.status(400).json({
        mensaje: "Estado inválido"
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

    const nuevoUsuario = await Usuario.create({
      nombre: nombre.trim(),
      usuario: usuarioNormalizado,
      password: passwordHash,
      rol: rol || "usuario",
      activo: activo === undefined ? true : activo
    });

    res.status(201).json({
      mensaje: "Usuario creado correctamente",
      usuario: {
        _id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        usuario: nuevoUsuario.usuario,
        rol: nuevoUsuario.rol,
        activo: nuevoUsuario.activo
      }
    });

  } catch (error) {
    console.error("Error al crear usuario:", error);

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

// ACTUALIZAR USUARIO
const actualizarUsuario = async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, usuario, password, rol, activo } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de usuario inválido"
      });
    }

    const usuarioEncontrado = await Usuario.findById(id);

    if (!usuarioEncontrado) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado"
      });
    }

    if (nombre !== undefined) {
      if (typeof nombre !== "string" || !nombre.trim()) {
        return res.status(400).json({
          mensaje: "Nombre inválido"
        });
      }
      usuarioEncontrado.nombre = nombre.trim();
    }

    if (usuario !== undefined) {
      if (typeof usuario !== "string" || !usuario.trim()) {
        return res.status(400).json({
          mensaje: "Nombre de usuario inválido"
        });
      }
      usuarioEncontrado.usuario = usuario.trim().toLowerCase();
    }

    if (rol !== undefined) {
      if (!["admin", "usuario"].includes(rol)) {
        return res.status(400).json({
          mensaje: "Rol inválido"
        });
      }
      usuarioEncontrado.rol = rol;
    }

    if (activo !== undefined) {
      if (typeof activo !== "boolean") {
        return res.status(400).json({
          mensaje: "Estado inválido"
        });
      }
      usuarioEncontrado.activo = activo;
    }

    if (password !== undefined && password !== "") {
      if (typeof password !== "string" || password.length < 8) {
        return res.status(400).json({
          mensaje: "La contraseña debe tener mínimo 8 caracteres"
        });
      }

      usuarioEncontrado.password = await bcrypt.hash(password, 12);
    }

    // Impedir que un administrador se quite sus propios permisos
    // o desactive su propia cuenta.
    if (
      String(usuarioEncontrado._id) === String(req.usuario._id) &&
      (usuarioEncontrado.rol !== "admin" || !usuarioEncontrado.activo)
    ) {
      return res.status(403).json({
        mensaje: "No puedes quitarte tus propios permisos ni desactivar tu cuenta"
      });
    }

    await usuarioEncontrado.save();

    res.status(200).json({
      mensaje: "Usuario actualizado correctamente",
      usuario: {
        _id: usuarioEncontrado._id,
        nombre: usuarioEncontrado.nombre,
        usuario: usuarioEncontrado.usuario,
        rol: usuarioEncontrado.rol,
        activo: usuarioEncontrado.activo
      }
    });

  } catch (error) {
    console.error("Error al actualizar usuario:", error);

    if (error.code === 11000) {
      return res.status(409).json({
        mensaje: "El nombre de usuario ya existe"
      });
    }

    res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};

// ELIMINAR USUARIO
const eliminarUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        mensaje: "ID de usuario inválido"
      });
    }

    if (String(req.usuario._id) === String(id)) {
      return res.status(403).json({
        mensaje: "No puedes eliminar tu propia cuenta"
      });
    }

    const usuario = await Usuario.findByIdAndDelete(id);

    if (!usuario) {
      return res.status(404).json({
        mensaje: "Usuario no encontrado"
      });
    }

    res.status(200).json({
      mensaje: "Usuario eliminado correctamente"
    });

  } catch (error) {
    console.error("Error al eliminar usuario:", error);

    res.status(500).json({
      mensaje: "Error interno del servidor"
    });
  }
};

module.exports = {
  listarUsuarios,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
};