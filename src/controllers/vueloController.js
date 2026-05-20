
/**
 * ============================================
 * CONTROLADOR DE VUELOS
 * ============================================

 */

const { Vuelo, Dron, Campo, DeteccionPlaga } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { obtenerClimaActual } = require('../services/climaService');
const { Op } = require('sequelize');

/**
 * GET /api/vuelos
 * Obtener todos los vuelos
 */
exports.obtenerVuelos = async (req, res, next) => {
  try {
    const { 
      estado, 
      dron_id, 
      campo_id, 
      fecha_desde, 
      fecha_hasta,
      page = 1, 
      limit = 10 
    } = req.query;

    const filtros = {};
    if (estado) filtros.estado = estado;
    if (dron_id) filtros.dron_id = dron_id;
    if (campo_id) filtros.campo_id = campo_id;
    
    if (fecha_desde && fecha_hasta) {
      filtros.fecha_vuelo = {
        [Op.between]: [new Date(fecha_desde), new Date(fecha_hasta)]
      };
    }

    const offset = (page - 1) * limit;

    const { count, rows: vuelos } = await Vuelo.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_vuelo', 'DESC']],
      include: [
        {
          model: Dron,
          as: 'dron',
          attributes: ['id', 'nombre', 'codigo']
        },
        {
          model: Campo,
          as: 'campo',
          attributes: ['id', 'nombre', 'tipo_cultivo']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        vuelos: vuelos,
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
 * GET /api/vuelos/:id
 * Obtener un vuelo por ID
 */
exports.obtenerVuelo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vuelo = await Vuelo.findByPk(id, {
      include: [
        {
          model: Dron,
          as: 'dron'
        },
        {
          model: Campo,
          as: 'campo'
        },
        {
          model: DeteccionPlaga,
          as: 'detecciones'
        }
      ]
    });

    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    res.json({
      success: true,
      data: { vuelo }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/vuelos
 * Crear nuevo vuelo (programar)
 */
exports.crearVuelo = async (req, res, next) => {
  try {
    const {
      codigo_vuelo,
      dron_id,
      campo_id,
      tipo_analisis,
      fecha_vuelo,
      observaciones
    } = req.body;

    // Verificar que el dron exista y esté disponible
    const dron = await Dron.findByPk(dron_id);
    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    if (!['Disponible', 'Cargando'].includes(dron.estado)) {
      throw createError(`El dron está ${dron.estado.toLowerCase()} y no puede programarse`, 400);
    }

    // Verificar que el campo exista
    const campo = await Campo.findByPk(campo_id);
    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Obtener clima del campo
    const clima = await obtenerClimaActual(campo.latitud, campo.longitud);

    const nuevoVuelo = await Vuelo.create({
      codigo_vuelo,
      dron_id,
      campo_id,
      tipo_analisis,
      fecha_vuelo: new Date(fecha_vuelo),
      temperatura_ambiente: clima.success ? clima.clima.temperatura : null,
      humedad_ambiente: clima.success ? clima.clima.humedad : null,
     
      condiciones_clima: clima.success ? clima.clima.descripcion : null,
      bateria_inicial: dron.bateria_actual,
      observaciones,
      estado: 'Programado'
    });

    // Actualizar estado del dron
    await dron.update({ estado: 'Disponible' });

    res.status(201).json({
      success: true,
      message: 'Vuelo programado exitosamente',
      data: { vuelo: nuevoVuelo }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/vuelos/:id
 * Actualizar vuelo
 */
exports.actualizarVuelo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const vuelo = await Vuelo.findByPk(id);

    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    await vuelo.update(datosActualizar);

    res.json({
      success: true,
      message: 'Vuelo actualizado exitosamente',
      data: { vuelo }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/vuelos/:id/completar
 * Marcar vuelo como completado
 */
exports.completarVuelo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      duracion_minutos,
      area_cubierta_hectarea,
      imagenes_capturadas,
      bateria_final,
      altitud_promedio,
      velocidad_promedio,
      observaciones
    } = req.body;

    const vuelo = await Vuelo.findByPk(id, {
      include: [{ model: Dron, as: 'dron' }]
    });

    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    if (vuelo.estado === 'Completado') {
      throw createError('Este vuelo ya está completado', 400);
    }

    // Actualizar vuelo
    await vuelo.update({
      estado: 'Completado',
      duracion_minutos,
      area_cubierta_hectarea,
      imagenes_capturadas: imagenes_capturadas || 0,
      bateria_final,
      altitud_promedio,
      velocidad_promedio,
      observaciones
    });

    // Actualizar estadísticas del dron
    const dron = vuelo.dron;
    await dron.update({
      estado: 'Disponible',
      bateria_actual: bateria_final || dron.bateria_actual,
      vuelos_totales: dron.vuelos_totales + 1,
      vuelos_hoy: dron.vuelos_hoy + 1,
      horas_vuelo_totales: parseFloat(dron.horas_vuelo_totales) + (duracion_minutos / 60)
    });

    res.json({
      success: true,
      message: 'Vuelo completado exitosamente',
      data: { vuelo }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/vuelos/:id/cancelar
 * Cancelar vuelo
 */
exports.cancelarVuelo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { motivo } = req.body;

    const vuelo = await Vuelo.findByPk(id, {
      include: [{ model: Dron, as: 'dron' }]
    });

    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    if (vuelo.estado === 'Completado') {
      throw createError('No se puede cancelar un vuelo completado', 400);
    }

    await vuelo.update({
      estado: 'Cancelado',
      observaciones: `Cancelado: ${motivo || 'Sin motivo especificado'}`
    });

    // Liberar el dron
    await vuelo.dron.update({ estado: 'Disponible' });

    res.json({
      success: true,
      message: 'Vuelo cancelado',
      data: { vuelo }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/vuelos/:id
 * Eliminar vuelo
 */
exports.eliminarVuelo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const vuelo = await Vuelo.findByPk(id);

    if (!vuelo) {
      throw createError('Vuelo no encontrado', 404);
    }

    if (vuelo.estado === 'En Vuelo') {
      throw createError('No se puede eliminar un vuelo en curso', 400);
    }

    await vuelo.destroy();

    res.json({
      success: true,
      message: 'Vuelo eliminado exitosamente'
    });

  } catch (error) {
    next(error);
  }
};