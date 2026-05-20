
/**
 * ============================================
 * SERVICIO DE ALMACENAMIENTO
 * ============================================

 */

const fs = require('fs');
const path = require('path');
const { uploadImage, deleteImage } = require('../config/cloudinary');
const { getPublicUrl } = require('../middlewares/uploadMiddleware');

/**
 * Determinar tipo de almacenamiento desde .env
 */
const STORAGE_TYPE = process.env.STORAGE_TYPE || 'local';

/**
 * Guardar archivo
 * Decide si usar almacenamiento local o Cloudinary
 * 
 * @param {string} filePath - Ruta temporal del archivo
 * @param {string} folder - Carpeta de destino
 * @returns {Promise} - Información del archivo guardado
 */
const guardarArchivo = async (filePath, folder = 'agridrone') => {
  try {
    if (STORAGE_TYPE === 'cloudinary') {
      // Subir a Cloudinary
      const result = await uploadImage(filePath, folder);
      
      // Eliminar archivo temporal local
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }

      return {
        success: true,
        tipo: 'cloudinary',
        url: result.url,
        publicId: result.publicId,
        datos: result
      };

    } else {
      // Almacenamiento local
      // El archivo ya está guardado por multer
      const url = getPublicUrl(filePath);

      return {
        success: true,
        tipo: 'local',
        url: url,
        path: filePath,
        publicId: null
      };
    }

  } catch (error) {
    console.error('Error al guardar archivo:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Guardar múltiples archivos
 * 
 * @param {Array} files - Array de archivos (objetos de multer)
 * @param {string} folder - Carpeta de destino
 * @returns {Promise} - Array de URLs guardadas
 */
const guardarMultiplesArchivos = async (files, folder = 'agridrone') => {
  try {
    const resultados = [];

    for (const file of files) {
      const resultado = await guardarArchivo(file.path, folder);
      if (resultado.success) {
        resultados.push({
          url: resultado.url,
          publicId: resultado.publicId,
          tipo: resultado.tipo,
          nombreOriginal: file.originalname
        });
      }
    }

    return {
      success: true,
      archivos: resultados,
      total: resultados.length
    };

  } catch (error) {
    console.error('Error al guardar múltiples archivos:', error.message);
    return {
      success: false,
      error: error.message,
      archivos: []
    };
  }
};

/**
 * Eliminar archivo
 * 
 * @param {string} identificador - URL o publicId del archivo
 * @param {string} tipo - 'local' o 'cloudinary'
 * @returns {Promise} - true si se eliminó correctamente
 */
const eliminarArchivo = async (identificador, tipo = STORAGE_TYPE) => {
  try {
    if (tipo === 'cloudinary') {
      // Eliminar de Cloudinary usando publicId
      return await deleteImage(identificador);

    } else {
      // Eliminar archivo local
      // Convertir URL a path local
      let filePath = identificador;
      
      // Si es una URL, extraer el path
      if (identificador.startsWith('http')) {
        const url = new URL(identificador);
        filePath = path.join(process.cwd(), url.pathname);
      }

      // Eliminar archivo
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
      }
      
      return false;
    }

  } catch (error) {
    console.error('Error al eliminar archivo:', error.message);
    return false;
  }
};

/**
 * Eliminar múltiples archivos
 * 
 * @param {Array} archivos - Array de objetos {url, publicId, tipo}
 * @returns {Promise} - Resultado de eliminación
 */
const eliminarMultiplesArchivos = async (archivos) => {
  try {
    let eliminados = 0;
    let errores = 0;

    for (const archivo of archivos) {
      const resultado = await eliminarArchivo(
        archivo.publicId || archivo.url,
        archivo.tipo
      );
      
      if (resultado) {
        eliminados++;
      } else {
        errores++;
      }
    }

    return {
      success: errores === 0,
      eliminados: eliminados,
      errores: errores,
      total: archivos.length
    };

  } catch (error) {
    console.error('Error al eliminar múltiples archivos:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Obtener estadísticas de almacenamiento local
 */
const obtenerEstadisticasLocal = () => {
  try {
    const uploadsDir = path.join(process.cwd(), 'uploads');
    
    if (!fs.existsSync(uploadsDir)) {
      return {
        success: true,
        archivos: 0,
        tamañoTotal: 0,
        carpetas: []
      };
    }

    let totalArchivos = 0;
    let tamañoTotal = 0;
    const carpetas = [];

    // Función recursiva para contar archivos y tamaño
    const contarArchivos = (dir) => {
      const archivos = fs.readdirSync(dir);
      
      archivos.forEach(archivo => {
        const rutaCompleta = path.join(dir, archivo);
        const stats = fs.statSync(rutaCompleta);
        
        if (stats.isDirectory()) {
          contarArchivos(rutaCompleta);
        } else {
          totalArchivos++;
          tamañoTotal += stats.size;
        }
      });
    };

    // Contar en cada subcarpeta
    const subcarpetas = fs.readdirSync(uploadsDir);
    subcarpetas.forEach(carpeta => {
      const rutaCarpeta = path.join(uploadsDir, carpeta);
      if (fs.statSync(rutaCarpeta).isDirectory()) {
        const archivos = fs.readdirSync(rutaCarpeta).length;
        carpetas.push({
          nombre: carpeta,
          archivos: archivos
        });
      }
    });

    contarArchivos(uploadsDir);

    return {
      success: true,
      archivos: totalArchivos,
      tamañoTotal: tamañoTotal,
      tamañoTotalMB: (tamañoTotal / (1024 * 1024)).toFixed(2),
      carpetas: carpetas
    };

  } catch (error) {
    console.error('Error al obtener estadísticas:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Limpiar archivos temporales antiguos (más de 24 horas)
 */
const limpiarArchivosTemporales = () => {
  try {
    const tempDir = path.join(process.cwd(), 'uploads', 'temp');
    
    if (!fs.existsSync(tempDir)) {
      return { success: true, eliminados: 0 };
    }

    const ahora = Date.now();
    const archivos = fs.readdirSync(tempDir);
    let eliminados = 0;

    archivos.forEach(archivo => {
      const rutaArchivo = path.join(tempDir, archivo);
      const stats = fs.statSync(rutaArchivo);
      
      // Eliminar si tiene más de 24 horas
      const edad = ahora - stats.mtimeMs;
      const horasViejas = 24 * 60 * 60 * 1000;
      
      if (edad > horasViejas) {
        fs.unlinkSync(rutaArchivo);
        eliminados++;
      }
    });

    return {
      success: true,
      eliminados: eliminados,
      mensaje: `Se eliminaron ${eliminados} archivos temporales`
    };

  } catch (error) {
    console.error('Error al limpiar temporales:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  guardarArchivo,
  guardarMultiplesArchivos,
  eliminarArchivo,
  eliminarMultiplesArchivos,
  obtenerEstadisticasLocal,
  limpiarArchivosTemporales,
  STORAGE_TYPE
};