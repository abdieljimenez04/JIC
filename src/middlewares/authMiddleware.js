
/**
 * ============================================
 * MIDDLEWARE DE AUTENTICACIÓN JWT
 * ============================================
 * Verifica que el usuario esté autenticado
 * mediante un token JWT válido
 * ============================================
 */

const jwt = require('jsonwebtoken');
const { createError } = require('./errorHandler');

/**

 */
const authMiddleware = async (req, res, next) => {
  try {
    // ====================================
    // 1. OBTENER TOKEN DEL HEADER
    // ====================================
    
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw createError('No se proporcionó token de autenticación', 401);
    }

    // Verificar que tenga el formato correcto "Bearer TOKEN"
    if (!authHeader.startsWith('Bearer ')) {
      throw createError('Formato de token inválido. Use: Bearer ', 401);
    }

    // Extraer el token (remover "Bearer ")
    const token = authHeader.substring(7);

    if (!token) {
      throw createError('Token vacío', 401);
    }

    // ====================================
    // 2. VERIFICAR Y DECODIFICAR TOKEN
    // ====================================
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

   

    // ====================================
    // 3. AGREGAR DATOS DEL USUARIO AL REQUEST
    // ====================================
    
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      rol: decoded.rol
    };

    // Continuar al siguiente middleware o controlador
    next();

  } catch (error) {
    // Manejar errores específicos de JWT
    if (error.name === 'TokenExpiredError') {
      return next(createError('Token expirado. Por favor, inicia sesión nuevamente', 401));
    }
    
    if (error.name === 'JsonWebTokenError') {
      return next(createError('Token inválido', 401));
    }

    // Otros errores
    next(error);
  }
};

/**
 * Middleware para verificar roles específicos
 * Debe usarse DESPUÉS de authMiddleware
 * 
 * @param {...string} roles - Roles permitidos
 * @returns {Function} - Middleware function
 * 
 * Uso:
 * router.delete('/campo/:id', authMiddleware, requireRole('Administrador'), controlador);
 */
const requireRole = (...roles) => {
  return (req, res, next) => {
    // Verificar que el usuario esté autenticado
    if (!req.user) {
      return next(createError('No autenticado', 401));
    }

    // Verificar que el rol del usuario esté en los roles permitidos
    if (!roles.includes(req.user.rol)) {
      return next(createError(
        `Acceso denegado. Se requiere rol: ${roles.join(' o ')}`,
        403
      ));
    }

    next();
  };
};

/**
 * Middleware opcional de autenticación
 * Si hay token, lo decodifica, sino continúa sin error
 * Útil para rutas que tienen diferente comportamiento según autenticación
 */
const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        rol: decoded.rol
      };
    }
    
    next();
  } catch (error) {
    // Si hay error en el token, simplemente continuar sin user
    next();
  }
};

module.exports = {
  authMiddleware,
  requireRole,
  optionalAuth
};