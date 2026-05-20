
/**
 * ============================================
 * CONFIGURACIÓN DE CLOUDINARY
 * ============================================
 
**/
const cloudinary = require('cloudinary').v2;

/**
 * Configurar Cloudinary con credenciales de .env
 * Registrarse en: https://cloudinary.com (Plan gratuito disponible)
 * 
 * Plan gratuito incluye:
 * - 25 GB de almacenamiento
 * - 25 GB de ancho de banda mensual
 * - Suficiente para ~100 imágenes/semana
 */
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true // Usar HTTPS para todas las URLs
});

/**
 * Función para subir imagen a Cloudinary
 * @param {string} filePath - Ruta del archivo a subir
 * @param {string} folder - Carpeta en Cloudinary donde guardar
 * @returns {Promise} - Datos de la imagen subida
 */
const uploadImage = async (filePath, folder = 'agridrone') => {
  try {
    // Opciones de subida
    const options = {
      folder: folder,                    // Carpeta en Cloudinary
      resource_type: 'auto',             // Detectar tipo automáticamente
      allowed_formats: ['jpg', 'png', 'jpeg', 'tiff', 'webp'], // Formatos permitidos
      transformation: [
        { quality: 'auto' },             // Optimización automática de calidad
        { fetch_format: 'auto' }         // Formato automático según navegador
      ]
    };

    // Subir imagen
    const result = await cloudinary.uploader.upload(filePath, options);
    
    return {
      success: true,
      url: result.secure_url,            // URL segura (HTTPS)
      publicId: result.public_id,        // ID público para futuras operaciones
      width: result.width,
      height: result.height,
      format: result.format,
      size: result.bytes
    };
  } catch (error) {
    console.error('❌ Error al subir imagen a Cloudinary:', error.message);
    throw new Error('Error al subir imagen a Cloudinary');
  }
};

/**
 * Función para eliminar imagen de Cloudinary
 * @param {string} publicId - ID público de la imagen
 * @returns {Promise} - true si se eliminó correctamente
 */
const deleteImage = async (publicId) => {
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    return result.result === 'ok';
  } catch (error) {
    console.error('❌ Error al eliminar imagen de Cloudinary:', error.message);
    return false;
  }
};

/**
 * Función para obtener información de una imagen
 * @param {string} publicId - ID público de la imagen
 * @returns {Promise} - Información de la imagen
 */
const getImageInfo = async (publicId) => {
  try {
    const result = await cloudinary.api.resource(publicId);
    return {
      url: result.secure_url,
      width: result.width,
      height: result.height,
      format: result.format,
      size: result.bytes,
      createdAt: result.created_at
    };
  } catch (error) {
    console.error('❌ Error al obtener info de imagen:', error.message);
    return null;
  }
};

/**
 * Función para generar URL transformada de imagen
 * Útil para miniaturas, recortes, etc.
 * @param {string} publicId - ID público de la imagen
 * @param {object} transformations - Transformaciones a aplicar
 * @returns {string} - URL de la imagen transformada
 */
const getTransformedUrl = (publicId, transformations = {}) => {
  return cloudinary.url(publicId, {
    ...transformations,
    secure: true
  });
};

// Exportar funciones de Cloudinary
module.exports = {
  cloudinary,
  uploadImage,
  deleteImage,
  getImageInfo,
  getTransformedUrl
};