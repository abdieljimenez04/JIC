
/**
 * ============================================
 * RUTAS DE DRONES
 * ============================================
 */

const express = require('express');
const router = express.Router();
const dronController = require('../controllers/dronController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { dronValidators, validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', dronController.obtenerDrones);
router.get('/:id', validateId, dronController.obtenerDron);

router.post('/',
  requireRole('Administrador', 'Operador'),
  dronValidators.create,
  dronController.crearDron
);

router.put('/:id',
  requireRole('Administrador', 'Operador'),
  validateId,
  dronController.actualizarDron
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  dronController.eliminarDron
);

router.put('/:id/estado',
  validateId,
  dronController.actualizarEstado
);

router.get('/:id/estadisticas',
  validateId,
  dronController.obtenerEstadisticas
);

module.exports = router;