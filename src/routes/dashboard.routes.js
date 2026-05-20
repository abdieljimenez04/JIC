
/**
 * ============================================
 * RUTAS DE DASHBOARD
 * ============================================
 */

const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.use(authMiddleware);

router.get('/metricas', dashboardController.obtenerMetricas);
router.get('/actividad-reciente', dashboardController.obtenerActividadReciente);
router.get('/estadisticas-plagas', dashboardController.obtenerEstadisticasPlagas);
router.get('/estadisticas-vuelos', dashboardController.obtenerEstadisticasVuelos);

module.exports = router;