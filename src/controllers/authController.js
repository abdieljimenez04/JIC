
/**
 * ============================================
 * CONTROLADOR DE AUTENTICACIÓN
 * ============================================

 */

const jwt = require('jsonwebtoken');
const { Usuario } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { enviarEmailBienvenida } = require('../services/emailService');

/**
 * Generar token JWT
 * @param {object} usuario - Objeto usuario
 * @returns {string} - Token JWT
 */
const generarToken = (usuario) => {
  return jwt.sign(
    {
      userId: usuario.id,
      email: usuario.email,
      rol: usuario.rol
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

/**
 * POST /api/auth/register
 * Registrar nuevo usuario
 */
exports.register = async (req, res, next) => {
  try {
    const {
      nombre_completo,
      email,
      telefono,
      rol,
      username,
      password,
      notificaciones_email,
      notificaciones_sms
    } = req.body;

    // Verificar si el email ya existe
    const usuarioExistente = await Usuario.findOne({ where: { email } });
    if (usuarioExistente) {
      throw createError('Este email ya está registrado', 409);
    }

    // Verificar si el username ya existe
    const usernameExistente = await Usuario.findOne({ where: { username } });
    if (usernameExistente) {
      throw createError('Este nombre de usuario ya está en uso', 409);
    }

    // Crear nuevo usuario
    const nuevoUsuario = await Usuario.create({
      nombre_completo,
      email,
      telefono,
      rol: rol || 'Visor',
      username,
      password_hash: password, // Se hasheará automáticamente por el hook
      notificaciones_email: notificaciones_email !== undefined ? notificaciones_email : true,
      notificaciones_sms: notificaciones_sms !== undefined ? notificaciones_sms : false
    });

    // Enviar email de bienvenida (sin await para no bloquear)
    enviarEmailBienvenida(email, nombre_completo).catch(err => {
      console.error('Error al enviar email de bienvenida:', err);
    });

    // Generar token
    const token = generarToken(nuevoUsuario);

    res.status(201).json({
      success: true,
      message: 'Usuario registrado exitosamente',
      data: {
        usuario: nuevoUsuario.toJSON(),
        token: token
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/login
 * Iniciar sesión
 */
exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Buscar usuario por email
    const usuario = await Usuario.findOne({ where: { email } });

    if (!usuario) {
      throw createError('Credenciales inválidas', 401);
    }

    // Verificar que el usuario esté activo
    if (!usuario.activo) {
      throw createError('Usuario inactivo. Contacte al administrador', 403);
    }

    // Comparar contraseña
    const passwordValido = await usuario.compararPassword(password);

    if (!passwordValido) {
      throw createError('Credenciales inválidas', 401);
    }

    // Actualizar último acceso
    usuario.ultimo_acceso = new Date();
    await usuario.save();

    // Generar token
    const token = generarToken(usuario);

    res.json({
      success: true,
      message: 'Login exitoso',
      data: {
        usuario: usuario.toJSON(),
        token: token
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/auth/me
 * Obtener datos del usuario autenticado
 */
exports.getMe = async (req, res, next) => {
  try {
    // req.user viene del middleware de autenticación
    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario) {
      throw createError('Usuario no encontrado', 404);
    }

    res.json({
      success: true,
      data: {
        usuario: usuario.toJSON()
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/me
 * Actualizar perfil del usuario autenticado
 */
exports.updateMe = async (req, res, next) => {
  try {
    const { nombre_completo, telefono, notificaciones_email, notificaciones_sms } = req.body;

    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario) {
      throw createError('Usuario no encontrado', 404);
    }

    // Actualizar campos permitidos
    if (nombre_completo) usuario.nombre_completo = nombre_completo;
    if (telefono !== undefined) usuario.telefono = telefono;
    if (notificaciones_email !== undefined) usuario.notificaciones_email = notificaciones_email;
    if (notificaciones_sms !== undefined) usuario.notificaciones_sms = notificaciones_sms;

    await usuario.save();

    res.json({
      success: true,
      message: 'Perfil actualizado exitosamente',
      data: {
        usuario: usuario.toJSON()
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/auth/change-password
 * Cambiar contraseña
 */
exports.changePassword = async (req, res, next) => {
  try {
    const { password_actual, password_nueva } = req.body;

    if (!password_actual || !password_nueva) {
      throw createError('Contraseña actual y nueva son requeridas', 400);
    }

    if (password_nueva.length < 6) {
      throw createError('La nueva contraseña debe tener al menos 6 caracteres', 400);
    }

    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario) {
      throw createError('Usuario no encontrado', 404);
    }

    // Verificar contraseña actual
    const passwordValido = await usuario.compararPassword(password_actual);

    if (!passwordValido) {
      throw createError('Contraseña actual incorrecta', 401);
    }

    // Actualizar contraseña (se hasheará automáticamente)
    usuario.password_hash = password_nueva;
    await usuario.save();

    res.json({
      success: true,
      message: 'Contraseña cambiada exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/auth/refresh
 * Refrescar token JWT
 */
exports.refreshToken = async (req, res, next) => {
  try {
    // El usuario ya está autenticado por el middleware
    const usuario = await Usuario.findByPk(req.user.id);

    if (!usuario || !usuario.activo) {
      throw createError('Usuario no válido', 401);
    }

    // Generar nuevo token
    const nuevoToken = generarToken(usuario);

    res.json({
      success: true,
      message: 'Token refrescado exitosamente',
      data: {
        token: nuevoToken
      }
    });

  } catch (error) {
    next(error);
  }
};