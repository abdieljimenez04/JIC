
/**
 * ============================================
 * MIDDLEWARE DE UPLOAD DE ARCHIVOS
 * ============================================

 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { createError } = require('./errorHandler');

/**
 * Crear carpetas de upload si no existen
 */
const createUploadDirs = () => {
  const dirs = [
    'uploads',
    'uploads/campos',
    'uploads/vuelos',
    'uploads/plagas',
    'uploads/drones',
    'uploads/temp'
  ];

  dirs.forEach(dir => {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
  });
};

// Crear directorios al iniciar
createUploadDirs();

/**
 * Configuración de almacenamiento local
 * Define dónde y cómo guardar los archivos
 */
const storage = multer.diskStorage({
  /**
   * Función para determinar el destino del archivo
   * @param {Request} req - Request object
   * @param {File} file - Archivo subido
   * @param {Function} cb - Callback (error, destination)
   */
  destination: (req, file, cb) => {
    // Determinar carpeta según el tipo de upload
    let folder = 'uploads/temp';

    // Extraer el tipo de la ruta de la petición
    if (req.baseUrl.includes('campos')) {
      folder = 'uploads/campos';
    } else if (req.baseUrl.includes('vuelos')) {
      folder = 'uploads/vuelos';
    } else if (req.baseUrl.includes('plagas') || req.baseUrl.includes('detecciones')) {
      folder = 'uploads/plagas';
    } else if (req.baseUrl.includes('drones')) {
      folder = 'uploads/drones';
    }

    cb(null, folder);
  },

  /**
   * Función para determinar el nombre del archivo
   * Formato: timestamp-random-originalname.ext
   */
  filename: (req, file, cb) => {
    // Generar nombre único para evitar colisiones
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    const nameWithoutExt = path.basename(file.originalname, ext);
    
    // Sanitizar el nombre (remover caracteres especiales)
    const safeName = nameWithoutExt.replace(/[^a-z0-9]/gi, '_').toLowerCase();
    
    cb(null, `${safeName}-${uniqueSuffix}${ext}`);
  }
});

/**
 * Filtro de archivos
 * Valida el tipo de archivo antes de guardarlo
 */
const fileFilter = (req, file, cb) => {
  // Tipos MIME permitidos
  const allowedMimes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/tiff',
    'image/tif'
  ];

  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true); // Aceptar archivo
  } else {
    cb(createError(
      `Tipo de archivo no permitido: ${file.mimetype}. Solo se permiten imágenes (JPG, PNG, GIF, WEBP, TIFF)`,
      400
    ), false);
  }
};

/**
 * Configuración principal de Multer
 */
const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024, // Límite: 10MB por archivo
    files: 10                     // Máximo 10 archivos por petición
  }
});

/**
 * Middleware para subir una sola imagen
 * Uso: router.post('/upload', uploadSingle('imagen'), controller)
 */
const uploadSingle = (fieldName = 'imagen') => {
  return upload.single(fieldName);
};

/**
 * Middleware para subir múltiples imágenes
 * Uso: router.post('/upload', uploadMultiple('imagenes', 5), controller)
 */
const uploadMultiple = (fieldName = 'imagenes', maxCount = 10) => {
  return upload.array(fieldName, maxCount);
};

/**
 * Middleware para subir múltiples campos con archivos
 * Uso: router.post('/upload', uploadFields([...]), controller)
 */
const uploadFields = (fields) => {
  return upload.fields(fields);
};

/**
 * Función helper para eliminar archivo del sistema
 * @param {string} filePath - Ruta del archivo a eliminar
 */
const deleteFile = (filePath) => {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      return true;
    }
    return false;
  } catch (error) {
    console.error('Error al eliminar archivo:', error);
    return false;
  }
};

/**
 * Función helper para obtener la URL pública del archivo
 * @param {string} filePath - Ruta del archivo
 * @returns {string} - URL pública
 */
const getPublicUrl = (filePath) => {
  if (!filePath) return null;
  
  const baseUrl = process.env.BACKEND_URL || 'http://localhost:5000';
  // Normalizar la ruta (reemplazar \ por / en Windows)
  const normalizedPath = filePath.replace(/\\/g, '/');
  
  return `${baseUrl}/${normalizedPath}`;
};

module.exports = {
  upload,
  uploadSingle,
  uploadMultiple,
  uploadFields,
  deleteFile,
  getPublicUrl,
  createUploadDirs
};