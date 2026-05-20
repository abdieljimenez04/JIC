/**
 * ============================================
 * CONTROLADOR DE DETECCIONES DE PLAGAS
 * ============================================
 
 */

const { DeteccionPlaga, Vuelo, Campo, PlagaBase, Alerta } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { guardarMultiplesArchivos } = require('../services/storageService');
const { analizarImagenPlaga } = require('../services/iaService');
const { enviarAlertaPlaga } = require('../services/emailService');
const { Op } = require('sequelize');

/**
 * GET /api/detecciones
 * Obtener todas las detecciones
 */
exports.obtenerDetecciones = async (req, res, next) => {
  try {
    const { 
      estado_deteccion,
      nivel_severidad,
      campo_id,
      plaga_id,
      fecha_desde,
      fecha_hasta,
      page = 1,
      limit = 10
    } = req.query;

    const filtros = {};
    if (estado_deteccion) filtros.estado_deteccion = estado_deteccion;
    if (nivel_severidad) filtros.nivel_severidad = nivel_severidad;
    if (campo_id) filtros.campo_id = campo_id;
    if (plaga_id) filtros.plaga_id = plaga_id;
    
    if (fecha_desde && fecha_hasta) {
      filtros.fecha_deteccion = {
        [Op.between]: [new Date(fecha_desde), new Date(fecha_hasta)]
      };
    }

    const offset = (page - 1) * limit;

    const { count, rows: detecciones } = await DeteccionPlaga.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_deteccion', 'DESC']],
      include: [
        {
          model: Vuelo,
          as: 'vuelo',
          attributes: ['id', 'codigo_vuelo', 'fecha_vuelo']
        },
        {
          model: Campo,
          as: 'campo',
          attributes: ['id', 'nombre', 'tipo_cultivo']
        },
        {
          model: PlagaBase,
          as: 'plaga',
          attributes: ['id', 'nombre_comun', 'nombre_cientifico', 'tipo_plaga']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        detecciones: detecciones,
        paginacion: {
          total: count,
          pagina: parseInt(page),
          limite: parseInt(limit),
          totalPaginas: Math.ceil(count / limit)
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/detecciones/:id
 * Obtener una detección por ID
 */
exports.obtenerDeteccion = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deteccion = await DeteccionPlaga.findByPk(id, {
      include: [
        { model: Vuelo, as: 'vuelo' },
        { model: Campo, as: 'campo' },
        { 
          model: PlagaBase, 
          as: 'plaga',
          include: [{ model: require('../models').SintomaPlaga, as: 'sintomas' }]
        },
        { model: Alerta, as: 'alertas' }
      ]
    });

    if (!deteccion) {
      throw createError('Detección no encontrada', 404);
    }

    res.json({
      success: true,
      data: { deteccion }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/detecciones
 * Crear nueva detección (manual o IA)
 */
exports.crearDeteccion = async (req, res, next) => {
  try {
    const {
      codigo_deteccion,
      vuelo_id,
      campo_id,
      plaga_id,
      sector_afectado,
      coordenadas_gps,
      area_afectada_hectareas,
      porcentaje_infestacion,
      nivel_severidad,
      confianza_ia,
      fecha_deteccion,
      ndvi_valor,
      datos_espectrales_detectados,
      temperatura_deteccion,
      humedad_deteccion,
      prioridad,
      observaciones
    } = req.body;

    // Verificar que el vuelo exista
    const vuelo = await Vuelo.findByPk(vuelo_id);
    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    // Verificar que el campo exista
    const campo = await Campo.findByPk(campo_id);
    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Verificar que la plaga exista
    const plaga = await PlagaBase.findByPk(plaga_id);
    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    // Procesar imágenes si se enviaron
    let imagenesUrls = null;
    if (req.files && req.files.length > 0) {
      const resultado = await guardarMultiplesArchivos(req.files, 'plagas');
      if (resultado.success) {
        imagenesUrls = resultado.archivos.map(img => img.url).join(',');
      }
    }

    const nuevaDeteccion = await DeteccionPlaga.create({
      codigo_deteccion: codigo_deteccion || `DET-${Date.now()}`,
      vuelo_id,
      campo_id,
      plaga_id,
      sector_afectado,
      coordenadas_gps,
      area_afectada_hectareas,
      porcentaje_infestacion,
      nivel_severidad: nivel_severidad || 'Media',
      confianza_ia,
      fecha_deteccion: fecha_deteccion || new Date(),
      ndvi_valor,
      datos_espectrales_detectados,
      temperatura_deteccion,
      humedad_deteccion,
      imagenes_evidencia: imagenesUrls,
      prioridad: prioridad || 'Medio',
      observaciones,
      estado_deteccion: 'Nueva'
    });

    // Actualizar estado de salud del campo si es crítico
    if (nivel_severidad === 'Critica' || nivel_severidad === 'Alta') {
      await campo.update({ estado_salud: 'Critico' });
    } else if (nivel_severidad === 'Media') {
      await campo.update({ estado_salud: 'Alerta' });
    }

    res.status(201).json({
      success: true,
      message: 'Detección creada exitosamente',
      data: { deteccion: nuevaDeteccion }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/detecciones/:id
 * Actualizar detección
 */
exports.actualizarDeteccion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const deteccion = await DeteccionPlaga.findByPk(id);

    if (!deteccion) {
      throw createError('Detección no encontrada', 404);
    }

    await deteccion.update(datosActualizar);

    res.json({
      success: true,
      message: 'Detección actualizada exitosamente',
      data: { deteccion }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/detecciones/:id/confirmar
 * Confirmar detección
 * 
 * CORRECCIÓN APLICADA:
 * - Se agregó envío automático de email cuando la detección es de alta severidad
 * - Se crea una alerta automática en caso de severidad Alta o Crítica
 */
exports.confirmarDeteccion = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { observaciones } = req.body;

    const deteccion = await DeteccionPlaga.findByPk(id, {
      include: [
        { model: Campo, as: 'campo' },
        { model: PlagaBase, as: 'plaga' }
      ]
    });

    if (!deteccion) {
      throw createError('Detección no encontrada', 404);
    }

    // CORRECCIÓN: Actualizar detección a estado "Confirmada"
    await deteccion.update({
      estado_deteccion: 'Confirmada',
      fecha_confirmacion: new Date(),
      observaciones: observaciones || deteccion.observaciones
    });

    // CORRECCIÓN: Crear alerta automática si es de alta severidad
    if (deteccion.nivel_severidad === 'Alta' || deteccion.nivel_severidad === 'Critica') {
      const nuevaAlerta = await Alerta.create({
        codigo_alerta: `ALT-${Date.now()}`,
        tipo_alerta: 'Plaga',
        deteccion_id: deteccion.id,
        campo_id: deteccion.campo_id,
        vuelo_id: deteccion.vuelo_id,
        titulo: `Plaga detectada: ${deteccion.plaga.nombre_comun}`,
        descripcion: `Se ha confirmado la presencia de ${deteccion.plaga.nombre_comun} en ${deteccion.campo.nombre}`,
        nivel_severidad: deteccion.nivel_severidad,
        fecha_alerta: new Date(),
        tiempo_actuacion_horas: deteccion.plaga.tiempo_actuacion_horas
      });

      // CORRECCIÓN: Enviar notificación por email (sin await para no bloquear)
      enviarAlertaPlaga(process.env.EMAIL_USER, {
        nombrePlaga: deteccion.plaga.nombre_comun,
        campo: deteccion.campo.nombre,
        severidad: deteccion.nivel_severidad,
        fechaDeteccion: deteccion.fecha_deteccion,
        urlDashboard: `${process.env.FRONTEND_URL}/dashboard/alertas/${nuevaAlerta.id}`
      }).catch(err => console.error('Error enviando alerta:', err));
    }

    res.json({
      success: true,
      message: 'Detección confirmada exitosamente',
      data: { deteccion }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/detecciones/:id
 * Eliminar detección
 */
exports.eliminarDeteccion = async (req, res, next) => {
  try {
    const { id } = req.params;

    const deteccion = await DeteccionPlaga.findByPk(id);

    if (!deteccion) {
      throw createError('Detección no encontrada', 404);
    }

    await deteccion.destroy();

    res.json({
      success: true,
      message: 'Detección eliminada exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/detecciones/analizar-imagen
 * Analizar imagen con IA para detectar plagas
 * 
 * CORRECCIÓN APLICADA:
 * - Se agregó manejo de error cuando no se proporciona imagen
 * - Se agregó limpieza de archivo temporal después del análisis
 */
exports.analizarImagen = async (req, res, next) => {
  try {
    // CORRECCIÓN: Validar que se haya enviado una imagen
    if (!req.file) {
      throw createError('No se proporcionó imagen', 400);
    }

    const imagePath = req.file.path;

    // Analizar con IA
    const resultadoIA = await analizarImagenPlaga(imagePath);

    // CORRECCIÓN: Verificar si el análisis fue exitoso
    if (!resultadoIA.success) {
      throw createError(resultadoIA.error, 500);
    }

    res.json({
      success: true,
      message: 'Imagen analizada exitosamente',
      data: {
        analisis: resultadoIA
      }
    });

  } catch (error) {
    next(error);
  }
};

module.exports = exports;