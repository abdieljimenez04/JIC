
/**
 * ============================================
 * RUTAS DE PLAGAS BASE
 * ============================================
 */

const express = require('express');
const router = express.Router();
const plagaController = require('../controllers/plagaController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', plagaController.obtenerPlagas);
router.get('/:id', validateId, plagaController.obtenerPlaga);

router.post('/',
  requireRole('Administrador', 'Agrónomo'),
  plagaController.crearPlaga
);

router.put('/:id',
  requireRole('Administrador', 'Agrónomo'),
  validateId,
  plagaController.actualizarPlaga
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  plagaController.eliminarPlaga
);

router.post('/:id/sintomas',
  requireRole('Administrador', 'Agrónomo'),
  validateId,
  plagaController.agregarSintoma
);

router.delete('/sintomas/:sintomaId',
  requireRole('Administrador', 'Agrónomo'),
  plagaController.eliminarSintoma
);

module.exports = router;