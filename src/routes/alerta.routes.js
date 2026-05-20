
/**
 * ============================================
 * RUTAS DE ALERTAS
 * ============================================
 */

const express = require('express');
const router = express.Router();
const alertaController = require('../controllers/alertaController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', alertaController.obtenerAlertas);
router.get('/activas/resumen', alertaController.obtenerResumenActivas);
router.get('/:id', validateId, alertaController.obtenerAlerta);

router.post('/',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  alertaController.crearAlerta
);

router.put('/:id',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  validateId,
  alertaController.actualizarAlerta
);

router.put('/:id/resolver',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  validateId,
  alertaController.resolverAlerta
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  alertaController.eliminarAlerta
);

module.exports = router;