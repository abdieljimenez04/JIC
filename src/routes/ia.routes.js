/**
 * ============================================
 * RUTAS DE INTELIGENCIA ARTIFICIAL
 * ============================================
 */

const express = require('express');
const router = express.Router();
const iaController = require('../controllers/iaController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { uploadSingle } = require('../middlewares/uploadMiddleware');

// Todas las rutas requieren autenticación
router.use(authMiddleware);

// ============================================
// ANÁLISIS DE IMÁGENES
// ============================================

/**
 * POST /api/ia/analizar-imagen
 * Analizar imagen de cultivo con IA (requiere upload de archivo)
 */
router.post('/analizar-imagen',
  uploadSingle('imagen'),
  iaController.analizarImagen
);

/**
 * POST /api/ia/describir-imagen
 * Describir contenido de imagen (alias de analizarImagen)
 */
router.post('/describir-imagen',
  uploadSingle('imagen'),
  iaController.describirImagen
);

// ============================================
// CONSULTAS Y CHATBOT
// ============================================

/**
 * POST /api/ia/consultar
 * Consultar información específica sobre plagas
 */
router.post('/consultar',
  iaController.consultarSobrePlaga
);

/**
 * POST /api/ia/chat
 * Chatbot interactivo con memoria de conversación
 */
router.post('/chat',
  iaController.chatbot
);

/**
 * POST /api/ia/buscar-plaga-similar
 * Buscar plagas similares por descripción
 */
router.post('/buscar-plaga-similar',
  iaController.buscarPlagaSimilar
);

/**
 * POST /api/ia/generar-recomendacion
 * Generar recomendación de tratamiento personalizada
 */
router.post('/generar-recomendacion',
  iaController.generarRecomendacion
);

// ============================================
// VERIFICACIÓN
// ============================================

/**
 * GET /api/ia/verificar
 * Verificar estado de la conexión con IA
 */
router.get('/verificar',
  iaController.verificarEstado
);

module.exports = router;