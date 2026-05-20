
/**
 * ============================================
 * VALIDADORES DE DATOS
 * ============================================

 */

const { body, param, query, validationResult } = require('express-validator');
const { createError } = require('./errorHandler');

/**

 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map(err => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value
    }));

    const error = createError('Errores de validación', 400);
    error.details = formattedErrors;
    return next(error);
  }
  
  next();
};

/**
 * Validadores para autenticación
 */
const authValidators = {
  // Validar registro de usuario
  register: [
    body('nombre_completo')
      .trim()
      .notEmpty().withMessage('El nombre completo es requerido')
      .isLength({ min: 3, max: 100 }).withMessage('El nombre debe tener entre 3 y 100 caracteres'),
    
    body('email')
      .trim()
      .notEmpty().withMessage('El email es requerido')
      .isEmail().withMessage('Email inválido')
      .normalizeEmail(),
    
    body('username')
      .trim()
      .notEmpty().withMessage('El nombre de usuario es requerido')
      .isLength({ min: 3, max: 50 }).withMessage('El username debe tener entre 3 y 50 caracteres')
      .matches(/^[a-zA-Z0-9_]+$/).withMessage('El username solo puede contener letras, números y guiones bajos'),
    
    body('password')
      .notEmpty().withMessage('La contraseña es requerida')
      .isLength({ min: 6 }).withMessage('La contraseña debe tener al menos 6 caracteres'),
    
    body('rol')
      .optional()
      .isIn(['Administrador', 'Operador', 'Técnico', 'Agrónomo', 'Visor'])
      .withMessage('Rol inválido'),
    
    validate
  ],

  // Validar login
  login: [
    body('email')
      .trim()
      .notEmpty().withMessage('El email es requerido')
      .isEmail().withMessage('Email inválido'),
    
    body('password')
      .notEmpty().withMessage('La contraseña es requerida'),
    
    validate
  ]
};

/**
 * Validadores para campos
 */
const campoValidators = {
  create: [
    body('nombre')
      .trim()
      .notEmpty().withMessage('El nombre del campo es requerido')
      .isLength({ max: 30 }).withMessage('El nombre no puede exceder 30 caracteres'),
    
    body('tipo_cultivo')
      .trim()
      .notEmpty().withMessage('El tipo de cultivo es requerido')
      .isLength({ max: 40 }).withMessage('El tipo de cultivo no puede exceder 40 caracteres'),
    
    body('area_hectarea')
      .notEmpty().withMessage('El área es requerida')
      .isFloat({ min: 0.01 }).withMessage('El área debe ser mayor a 0'),
    
    body('etapa_cultivo')
      .trim()
      .notEmpty().withMessage('La etapa del cultivo es requerida'),
    
    body('latitud')
      .notEmpty().withMessage('La latitud es requerida')
      .isFloat({ min: -90, max: 90 }).withMessage('Latitud inválida'),
    
    body('longitud')
      .notEmpty().withMessage('La longitud es requerida')
      .isFloat({ min: -180, max: 180 }).withMessage('Longitud inválida'),
    
    body('fecha_siembra')
      .optional()
      .isDate().withMessage('Fecha de siembra inválida'),
    
    validate
  ],

  update: [
    param('id').isInt().withMessage('ID inválido'),
    body('nombre').optional().trim().isLength({ max: 30 }),
    body('tipo_cultivo').optional().trim().isLength({ max: 40 }),
    body('area_hectarea').optional().isFloat({ min: 0.01 }),
    body('latitud').optional().isFloat({ min: -90, max: 90 }),
    body('longitud').optional().isFloat({ min: -180, max: 180 }),
    validate
  ]
};

/**
 * Validadores para drones
 */
const dronValidators = {
  create: [
    body('codigo')
      .trim()
      .notEmpty().withMessage('El código del dron es requerido')
      .isLength({ max: 50 }).withMessage('El código no puede exceder 50 caracteres'),
    
    body('nombre')
      .trim()
      .notEmpty().withMessage('El nombre del dron es requerido')
      .isLength({ max: 50 }).withMessage('El nombre no puede exceder 50 caracteres'),
    
    body('modelo')
      .optional()
      .trim()
      .isLength({ max: 50 }).withMessage('El modelo no puede exceder 50 caracteres'),
    
    body('estado')
      .optional()
      .isIn(['Disponible', 'En vuelo', 'Cargando', 'Mantenimiento', 'Fuera de servicio'])
      .withMessage('Estado inválido'),
    
    validate
  ]
};

/**
 * Validadores para vuelos
 */
const vueloValidators = {
  create: [
    body('codigo_vuelo')
      .trim()
      .notEmpty().withMessage('El código del vuelo es requerido'),
    
    body('dron_id')
      .notEmpty().withMessage('El ID del dron es requerido')
      .isInt().withMessage('ID del dron inválido'),
    
    body('campo_id')
      .notEmpty().withMessage('El ID del campo es requerido')
      .isInt().withMessage('ID del campo inválido'),
    
    body('tipo_analisis')
      .trim()
      .notEmpty().withMessage('El tipo de análisis es requerido'),
    
    body('fecha_vuelo')
      .notEmpty().withMessage('La fecha del vuelo es requerida')
      .isISO8601().withMessage('Fecha inválida'),
    
    validate
  ]
};

/**
 * Validador genérico de ID en parámetros
 */
const validateId = [
  param('id').isInt().withMessage('ID inválido'),
  validate
];

module.exports = {
  validate,
  authValidators,
  campoValidators,
  dronValidators,
  vueloValidators,
  validateId
};