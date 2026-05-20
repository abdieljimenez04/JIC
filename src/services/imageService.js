
/**
 * ============================================
 * SERVICIO DE PROCESAMIENTO DE IMÁGENES
 * ============================================
 
 */

const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

/**
 * Calcular NDVI (Índice de Vegetación de Diferencia Normalizada)
 * NDVI = (NIR - Red) / (NIR + Red)
 * 
 * Valores de NDVI:
 * - 0.8 - 1.0: Vegetación muy densa y saludable
 * - 0.6 - 0.8: Vegetación moderadamente densa
 * - 0.2 - 0.6: Vegetación escasa
 * - -1.0 - 0.2: Suelo desnudo, agua, nieve
 * 
 * @param {string} nirImagePath - Ruta de imagen Near-Infrared (NIR)
 * @param {string} redImagePath - Ruta de imagen Red
 * @returns {Promise} - Resultados del cálculo NDVI
 */
const calcularNDVI = async (nirImagePath, redImagePath) => {
  try {
    // Leer bandas NIR y Red
    const nirBuffer = await sharp(nirImagePath).raw().toBuffer({ resolveWithObject: true });
    const redBuffer = await sharp(redImagePath).raw().toBuffer({ resolveWithObject: true });

    // Verificar que las imágenes tengan el mismo tamaño
    if (nirBuffer.info.width !== redBuffer.info.width || 
        nirBuffer.info.height !== redBuffer.info.height) {
      throw new Error('Las imágenes deben tener el mismo tamaño');
    }

    const width = nirBuffer.info.width;
    const height = nirBuffer.info.height;
    const pixels = width * height;

    // Arrays para almacenar valores NDVI
    const ndviValues = new Float32Array(pixels);
    let ndviSum = 0;
    let validPixels = 0;

    // Calcular NDVI pixel por pixel
    for (let i = 0; i < pixels; i++) {
      const nir = nirBuffer.data[i];
      const red = redBuffer.data[i];

      // Calcular NDVI
      const denominator = nir + red;
      if (denominator !== 0) {
        const ndvi = (nir - red) / denominator;
        ndviValues[i] = ndvi;
        ndviSum += ndvi;
        validPixels++;
      } else {
        ndviValues[i] = -1; // Valor inválido
      }
    }

    // Calcular estadísticas
    const ndviPromedio = ndviSum / validPixels;
    const sortedValues = Array.from(ndviValues).filter(v => v > -1).sort((a, b) => a - b);
    const ndviMin = sortedValues[0];
    const ndviMax = sortedValues[sortedValues.length - 1];
    const ndviMediana = sortedValues[Math.floor(sortedValues.length / 2)];

    // Clasificar salud de la vegetación
    let saludVegetacion = 'Desconocida';
    if (ndviPromedio >= 0.8) {
      saludVegetacion = 'Excelente';
    } else if (ndviPromedio >= 0.6) {
      saludVegetacion = 'Buena';
    } else if (ndviPromedio >= 0.4) {
      saludVegetacion = 'Moderada';
    } else if (ndviPromedio >= 0.2) {
      saludVegetacion = 'Pobre';
    } else {
      saludVegetacion = 'Crítica';
    }

    // Generar imagen de mapa de calor NDVI
    const outputPath = path.join('uploads', 'temp', `ndvi_${Date.now()}.png`);
    await generarMapaCalorNDVI(ndviValues, width, height, outputPath);

    return {
      success: true,
      estadisticas: {
        promedio: parseFloat(ndviPromedio.toFixed(3)),
        minimo: parseFloat(ndviMin.toFixed(3)),
        maximo: parseFloat(ndviMax.toFixed(3)),
        mediana: parseFloat(ndviMediana.toFixed(3)),
        pixelesValidos: validPixels,
        pixelesTotales: pixels
      },
      clasificacion: saludVegetacion,
      mapaCalor: outputPath,
      dimensiones: {
        ancho: width,
        alto: height
      },
      interpretacion: interpretarNDVI(ndviPromedio)
    };

  } catch (error) {
    console.error('Error al calcular NDVI:', error.message);
    return {
      success: false,
      error: 'Error al calcular NDVI',
      detalles: error.message
    };
  }
};

/**
 * Generar mapa de calor de NDVI
 * Convierte valores NDVI en imagen colorizada
 */
const generarMapaCalorNDVI = async (ndviValues, width, height, outputPath) => {
  try {
    // Crear buffer RGB para el mapa de calor
    const rgbBuffer = Buffer.alloc(width * height * 3);

    for (let i = 0; i < ndviValues.length; i++) {
      const ndvi = ndviValues[i];
      const idx = i * 3;

      // Mapear NDVI a colores (rojo = bajo, amarillo = medio, verde = alto)
      if (ndvi < 0) {
        // Azul para agua/inválido
        rgbBuffer[idx] = 0;
        rgbBuffer[idx + 1] = 0;
        rgbBuffer[idx + 2] = 255;
      } else if (ndvi < 0.2) {
        // Marrón/Rojo para suelo desnudo
        rgbBuffer[idx] = 139;
        rgbBuffer[idx + 1] = 69;
        rgbBuffer[idx + 2] = 19;
      } else if (ndvi < 0.4) {
        // Amarillo para vegetación escasa
        rgbBuffer[idx] = 255;
        rgbBuffer[idx + 1] = 255;
        rgbBuffer[idx + 2] = 0;
      } else if (ndvi < 0.6) {
        // Verde claro para vegetación moderada
        rgbBuffer[idx] = 144;
        rgbBuffer[idx + 1] = 238;
        rgbBuffer[idx + 2] = 144;
      } else {
        // Verde oscuro para vegetación densa
        rgbBuffer[idx] = 0;
        rgbBuffer[idx + 1] = 128;
        rgbBuffer[idx + 2] = 0;
      }
    }

    // Guardar como PNG
    await sharp(rgbBuffer, {
      raw: {
        width: width,
        height: height,
        channels: 3
      }
    })
    .png()
    .toFile(outputPath);

    return outputPath;

  } catch (error) {
    console.error('Error al generar mapa de calor:', error.message);
    throw error;
  }
};

/**
 * Interpretar valor NDVI
 */
const interpretarNDVI = (ndvi) => {
  if (ndvi >= 0.8) {
    return 'Vegetación muy densa y saludable. Condiciones óptimas de crecimiento.';
  } else if (ndvi >= 0.6) {
    return 'Vegetación saludable con buena densidad. Crecimiento normal.';
  } else if (ndvi >= 0.4) {
    return 'Vegetación moderada. Posible estrés leve o inicio de crecimiento.';
  } else if (ndvi >= 0.2) {
    return 'Vegetación escasa. Posible estrés hídrico o nutricional. Requiere atención.';
  } else if (ndvi >= 0) {
    return 'Vegetación muy escasa o suelo desnudo. Requiere intervención inmediata.';
  } else {
    return 'Sin vegetación. Puede ser agua, sombras o datos inválidos.';
  }
};

/**
 * Redimensionar imagen manteniendo aspecto
 */
const redimensionarImagen = async (inputPath, outputPath, maxWidth = 1920, maxHeight = 1080) => {
  try {
    await sharp(inputPath)
      .resize(maxWidth, maxHeight, {
        fit: 'inside',
        withoutEnlargement: true
      })
      .toFile(outputPath);

    return {
      success: true,
      outputPath: outputPath
    };

  } catch (error) {
    console.error('Error al redimensionar imagen:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Optimizar imagen (comprimir)
 */
const optimizarImagen = async (inputPath, outputPath, calidad = 80) => {
  try {
    const info = await sharp(inputPath)
      .jpeg({ quality: calidad, progressive: true })
      .toFile(outputPath);

    return {
      success: true,
      outputPath: outputPath,
      tamañoOriginal: fs.statSync(inputPath).size,
      tamañoOptimizado: info.size,
      porcentajeReduccion: ((1 - (info.size / fs.statSync(inputPath).size)) * 100).toFixed(2)
    };

  } catch (error) {
    console.error('Error al optimizar imagen:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Extraer metadatos de imagen
 */
const extraerMetadatos = async (imagePath) => {
  try {
    const metadata = await sharp(imagePath).metadata();

    return {
      success: true,
      metadatos: {
        formato: metadata.format,
        ancho: metadata.width,
        alto: metadata.height,
        canales: metadata.channels,
        profundidad: metadata.depth,
        densidad: metadata.density,
        hasAlpha: metadata.hasAlpha,
        orientacion: metadata.orientation,
        espacio: metadata.space
      }
    };

  } catch (error) {
    console.error('Error al extraer metadatos:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

module.exports = {
  calcularNDVI,
  generarMapaCalorNDVI,
  redimensionarImagen,
  optimizarImagen,
  extraerMetadatos
};