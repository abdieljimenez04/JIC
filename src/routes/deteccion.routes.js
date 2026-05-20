
/**
 * ============================================
 * RUTAS DE DETECCIONES
 * ============================================
 */

const express = require('express');
const router = express.Router();
const deteccionController = require('../controllers/deteccionController');
const { authMiddleware, requireRole } = require('../middlewares/authMiddleware');
const { uploadMultiple, uploadSingle } = require('../middlewares/uploadMiddleware');
const { validateId } = require('../middlewares/validators');

router.use(authMiddleware);

router.get('/', deteccionController.obtenerDetecciones);
router.get('/:id', validateId, deteccionController.obtenerDeteccion);

router.post('/',
  requireRole('Administrador', 'Operador', 'Técnico', 'Agrónomo'),
  uploadMultiple('imagenes', 5),
  deteccionController.crearDeteccion
);

router.put('/:id',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  validateId,
  deteccionController.actualizarDeteccion
);

router.put('/:id/confirmar',
  requireRole('Administrador', 'Operador', 'Agrónomo'),
  validateId,
  deteccionController.confirmarDeteccion
);

router.delete('/:id',
  requireRole('Administrador'),
  validateId,
  deteccionController.eliminarDeteccion
);

router.post('/analizar-imagen',
  uploadSingle('imagen'),
  deteccionController.analizarImagen
);

module.exports = router;