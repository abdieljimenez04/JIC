
/**
 * ============================================
 * RUTAS DE TRATAMIENTOS
 * ============================================
 */

const express = require('express');
const router = express.Router();
const tratamientoController = require('../controllers/tratamientoController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', tratamientoController.obtenerTratamientos);
router.get('/:id', validateId, tratamientoController.obtenerTratamiento);

router.post('/',
  requireRole('Administrador', 'Operador', 'Agrónomo', 'Técnico'),
  tratamientoController.crearTratamiento
);

router.put('/:id',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  validateId,
  tratamientoController.actualizarTratamiento
);

router.put('/:id/evaluar',
  requireRole('Administrador', 'Agrónomo'),
  validateId,
  tratamientoController.evaluarTratamiento
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  tratamientoController.eliminarTratamiento
);

module.exports = router;