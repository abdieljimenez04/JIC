
/**
 * ============================================
 * MIDDLEWARE DE MANEJO GLOBAL DE ERRORES
 * ============================================

 */

/**
 
 * 
 * @param {Error} err - Objeto de error
 * @param {Request} req - Objeto de petición
 * @param {Response} res - Objeto de respuesta
 * @param {Function} next - Función next (no se usa pero es requerida)
 */
const errorHandler = (err, req, res, next) => {
  // Log del error en consola para debugging
  console.error('❌ ERROR:', err);

 
  // Si el error ya tiene un statusCode, usarlo, sino usar 500
  const statusCode = err.statusCode || 500;


  // En producción, no mostrar detalles internos
  let message = err.message || 'Error interno del servidor';
  
  // En producción, ocultar mensajes de error internos
  if (process.env.NODE_ENV === 'production' && statusCode === 500) {
    message = 'Error interno del servidor';
  }

  // Estructura de respuesta de error
  const errorResponse = {
    success: false,
    error: {
      message: message,
      statusCode: statusCode,
      timestamp: new Date().toISOString(),
      path: req.originalUrl,
      method: req.method
    }
  };

  // En desarrollo, incluir más detalles del error
  if (process.env.NODE_ENV !== 'production') {
    errorResponse.error.stack = err.stack;
    errorResponse.error.name = err.name;
  }

  // Errores específicos de Sequelize (Base de datos)
  if (err.name === 'SequelizeValidationError') {
    errorResponse.error.message = 'Error de validación de datos';
    errorResponse.error.details = err.errors.map(e => ({
      field: e.path,
      message: e.message
    }));
    return res.status(400).json(errorResponse);
  }

  if (err.name === 'SequelizeUniqueConstraintError') {
    errorResponse.error.message = 'Ya existe un registro con estos datos';
    errorResponse.error.field = err.errors[0]?.path;
    return res.status(409).json(errorResponse);
  }

  if (err.name === 'SequelizeForeignKeyConstraintError') {
    errorResponse.error.message = 'Error de integridad referencial';
    return res.status(409).json(errorResponse);
  }

  // Errores de JWT
  if (err.name === 'JsonWebTokenError') {
    errorResponse.error.message = 'Token inválido';
    return res.status(401).json(errorResponse);
  }

  if (err.name === 'TokenExpiredError') {
    errorResponse.error.message = 'Token expirado';
    return res.status(401).json(errorResponse);
  }

  // Errores de validación de Express Validator
  if (err.name === 'ValidationError') {
    errorResponse.error.message = 'Datos inválidos';
    errorResponse.error.details = err.details;
    return res.status(400).json(errorResponse);
  }

  // Enviar respuesta de error
  res.status(statusCode).json(errorResponse);
};

/**
 * Función helper para crear errores personalizados
 * Útil en controladores para lanzar errores con códigos específicos
 * 
 * @param {string} message - Mensaje de error
 * @param {number} statusCode - Código HTTP
 * @returns {Error} - Objeto Error con statusCode
 */
const createError = (message, statusCode = 500) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

module.exports = errorHandler;
module.exports.createError = createError;