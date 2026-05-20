
/**
 * ============================================
 * ÍNDICE CENTRALIZADO DE RUTAS
 * ============================================

 */

const express = require('express');
const router = express.Router();

// Importar rutas
const authRoutes = require('./auth.routes');
const campoRoutes = require('./campo.routes');
const dronRoutes = require('./dron.routes');
const vueloRoutes = require('./vuelo.routes');
const plagaRoutes = require('./plaga.routes');
const deteccionRoutes = require('./deteccion.routes');
const alertaRoutes = require('./alerta.routes');
const tratamientoRoutes = require('./tratamiento.routes');
const dashboardRoutes = require('./dashboard.routes');
const iaRoutes = require('./ia.routes');

// Documentación del API
router.get('/docs', (req, res) => {
  res.json({
    success: true,
    message: 'Documentación del API AgriDrone Monitor',
    version: '1.0.0',
    endpoints: {
      auth: {
        base: '/api/auth',
        rutas: [
          'POST /register - Registrar usuario',
          'POST /login - Iniciar sesión',
          'GET /me - Obtener perfil',
          'PUT /me - Actualizar perfil',
          'PUT /change-password - Cambiar contraseña',
          'POST /refresh - Refrescar token'
        ]
      },
      campos: {
        base: '/api/campos',
        rutas: [
          'GET / - Listar campos',
          'GET /:id - Obtener campo',
          'POST / - Crear campo',
          'PUT /:id - Actualizar campo',
          'DELETE /:id - Eliminar campo',
          'PUT /:id/actualizar-clima - Actualizar clima',
          'GET /:id/estadisticas - Estadísticas del campo'
        ]
      },
      drones: {
        base: '/api/drones',
        rutas: [
          'GET / - Listar drones',
          'GET /:id - Obtener dron',
          'POST / - Crear dron',
          'PUT /:id - Actualizar dron',
          'DELETE /:id - Eliminar dron',
          'PUT /:id/estado - Actualizar estado',
          'GET /:id/estadisticas - Estadísticas del dron'
        ]
      },
      vuelos: {
        base: '/api/vuelos',
        rutas: [
          'GET / - Listar vuelos',
          'GET /:id - Obtener vuelo',
          'POST / - Programar vuelo',
          'PUT /:id - Actualizar vuelo',
          'PUT /:id/completar - Completar vuelo',
          'PUT /:id/cancelar - Cancelar vuelo',
          'DELETE /:id - Eliminar vuelo'
        ]
      },
      plagas: {
        base: '/api/plagas',
        rutas: [
          'GET / - Listar plagas',
          'GET /:id - Obtener plaga',
          'POST / - Crear plaga',
          'PUT /:id - Actualizar plaga',
          'DELETE /:id - Eliminar plaga',
          'POST /:id/sintomas - Agregar síntoma',
          'DELETE /sintomas/:id - Eliminar síntoma'
        ]
      },
      detecciones: {
        base: '/api/detecciones',
        rutas: [
          'GET / - Listar detecciones',
          'GET /:id - Obtener detección',
          'POST / - Crear detección',
          'PUT /:id - Actualizar detección',
          'PUT /:id/confirmar - Confirmar detección',
          'DELETE /:id - Eliminar detección',
          'POST /analizar-imagen - Analizar imagen'
        ]
      },
      alertas: {
        base: '/api/alertas',
        rutas: [
          'GET / - Listar alertas',
          'GET /:id - Obtener alerta',
          'GET /activas/resumen - Resumen de alertas activas',
          'POST / - Crear alerta',
          'PUT /:id - Actualizar alerta',
          'PUT /:id/resolver - Resolver alerta',
          'DELETE /:id - Eliminar alerta'
        ]
      },
      tratamientos: {
        base: '/api/tratamientos',
        rutas: [
          'GET / - Listar tratamientos',
          'GET /:id - Obtener tratamiento',
          'POST / - Registrar tratamiento',
          'PUT /:id - Actualizar tratamiento',
          'PUT /:id/evaluar - Evaluar tratamiento',
          'DELETE /:id - Eliminar tratamiento'
        ]
      },
      dashboard: {
        base: '/api/dashboard',
        rutas: [
          'GET /metricas - Métricas generales',
          'GET /actividad-reciente - Actividad reciente',
          'GET /estadisticas-plagas - Estadísticas de plagas',
          'GET /estadisticas-vuelos - Estadísticas de vuelos'
        ]
      },
      ia: {
        base: '/api/ia',
        rutas: [
          'POST /analizar-imagen - Analizar imagen con IA',
          'POST /describir-imagen - Describir imagen',
          'POST /consultar - Consultar sobre plaga',
          'POST /buscar-plaga-similar - Buscar plaga similar',
          'POST /generar-recomendacion - Generar recomendación'
        ]
      }
    },
    autenticacion: {
      tipo: 'JWT (Bearer Token)',
      header: 'Authorization: Bearer ',
      expiracion: '7 días'
    }
  });
});

// Montar rutas
router.use('/auth', authRoutes);
router.use('/campos', campoRoutes);
router.use('/drones', dronRoutes);
router.use('/vuelos', vueloRoutes);
router.use('/plagas', plagaRoutes);
router.use('/detecciones', deteccionRoutes);
router.use('/alertas', alertaRoutes);
router.use('/tratamientos', tratamientoRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/ia', iaRoutes);

module.exports = router;

