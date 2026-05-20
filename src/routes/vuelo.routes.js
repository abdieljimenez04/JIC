
/**
 * ============================================
 * RUTAS DE VUELOS
 * ============================================
 */

const express = require('express');
const router = express.Router();
const vueloController = require('../controllers/vueloController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { vueloValidators, validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', vueloController.obtenerVuelos);
router.get('/:id', validateId, vueloController.obtenerVuelo);

router.post('/',
  requireRole('Administrador', 'Operador'),
  vueloValidators.create,
  vueloController.crearVuelo
);

router.put('/:id',
  requireRole('Administrador', 'Operador'),
  validateId,
  vueloController.actualizarVuelo
);

router.put('/:id/completar',
  requireRole('Administrador', 'Operador', 'Técnico'),
  validateId,
  vueloController.completarVuelo
);

router.put('/:id/cancelar',
  requireRole('Administrador', 'Operador'),
  validateId,
  vueloController.cancelarVuelo
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  vueloController.eliminarVuelo
);

module.exports = router;