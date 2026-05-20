
/**
 * ============================================
 * RUTAS DE AUTENTICACIÓN
 * ============================================
 */

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { authValidators } = require('../middlewares/validators');

// Rutas públicas
router.post('/register', authValidators.register, authController.register);
router.post('/login', authValidators.login, authController.login);

// Rutas protegidas (requieren autenticación)
router.get('/me', authMiddleware, authController.getMe);
router.put('/me', authMiddleware, authController.updateMe);
router.put('/change-password', authMiddleware, authController.changePassword);
router.post('/refresh', authMiddleware, authController.refreshToken);

module.exports = router;