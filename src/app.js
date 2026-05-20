/**
 * ============================================
 * CONFIGURACIÓN DE EXPRESS
 * ============================================

 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

// Importar el manejador de errores global
const errorHandler = require('./middlewares/errorHandler');

// Importar rutas centralizadas
const routes = require('./routes');

// Crear instancia de Express
const app = express();

// ====================================
// MIDDLEWARES DE SEGURIDAD
// ====================================


app.use(helmet());


const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5500',
  'http://127.0.0.1:5500',
  'http://localhost:5000',
  'http://127.0.0.1:5000'
];

app.use(cors({
  origin: function(origin, callback) {
    // Permitir peticiones sin origen (como Postman o curl)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.log(`⚠️ CORS bloqueó la petición desde: ${origin}`);
      callback(null, true); // En desarrollo, permitir todos (opcional)
      // Para producción estricta, usar:
      // callback(new Error('No permitido por CORS'));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));

// ====================================
// MIDDLEWARES DE PARSEO
// ====================================


app.use(express.json({ limit: '50mb' }));


app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// ====================================
// MIDDLEWARE DE LOGGING
// ====================================


if (process.env.NODE_ENV === 'production') {
  app.use(morgan('combined'));
} else {
  app.use(morgan('dev'));
}

// ====================================
// ARCHIVOS ESTÁTICOS
// ====================================


app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// ====================================
// RUTA DE BIENVENIDA
// ====================================


app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🚁 Bienvenido al API de AgriDrone Monitor',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth',
      campos: '/api/campos',
      drones: '/api/drones',
      vuelos: '/api/vuelos',
      plagas: '/api/plagas',
      detecciones: '/api/detecciones',
      alertas: '/api/alertas',
      tratamientos: '/api/tratamientos',
      dashboard: '/api/dashboard',
      ia: '/api/ia'
    },
    documentation: '/api/docs',
    status: 'online'
  });
});


app.get('/health', (req, res) => {
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    memory: process.memoryUsage()
  });
});

// ====================================
// RUTAS DEL API
// ====================================


app.use('/api', routes);

// ====================================
// RUTA 404 - NO ENCONTRADA
// ====================================


app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Ruta no encontrada: ${req.method} ${req.originalUrl}`,
    hint: 'Verifica la documentación en /api/docs'
  });
});

// ====================================
// MIDDLEWARE DE MANEJO DE ERRORES
// ====================================


app.use(errorHandler);

// Exportar la aplicación configurada
module.exports = app;