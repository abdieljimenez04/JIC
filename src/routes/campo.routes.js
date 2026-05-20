
/**
 * ============================================
 * RUTAS DE CAMPOS
 * ============================================
 */

const express = require('express');
const router = express.Router();
const campoController = require('../controllers/campoController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { campoValidators, validateId } = require('../middlewares/validators');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// Obtener todos los campos
router.get('/', campoController.obtenerCampos);

// Obtener un campo específico
router.get('/:id', validateId, campoController.obtenerCampo);

// Crear nuevo campo (solo Administrador y Operador)
router.post('/', 
  requireRole('Administrador', 'Operador'),
  campoValidators.create,
  campoController.crearCampo
);

// Actualizar campo (solo Administrador y Operador)
router.put('/:id',
  requireRole('Administrador', 'Operador'),
  campoValidators.update,
  campoController.actualizarCampo
);

// Eliminar campo (solo Administrador)
router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  campoController.eliminarCampo
);

// Actualizar clima del campo
router.put('/:id/actualizar-clima',
  validateId,
  campoController.actualizarClima
);

// Obtener estadísticas del campo
router.get('/:id/estadisticas',
  validateId,
  campoController.obtenerEstadisticas
);

module.exports = router;