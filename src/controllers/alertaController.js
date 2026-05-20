
/**
 * ============================================
 * CONTROLADOR DE ALERTAS
 * ============================================

 */

const { Alerta, Campo, DeteccionPlaga, Vuelo } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { Op } = require('sequelize');

/**
 * GET /api/alertas
 * Obtener todas las alertas
 */
exports.obtenerAlertas = async (req, res, next) => {
  try {
    const {
      estado,
      tipo_alerta,
      nivel_severidad,
      campo_id,
      page = 1,
      limit = 10
    } = req.query;

    const filtros = {};
    if (estado) filtros.estado = estado;
    if (tipo_alerta) filtros.tipo_alerta = tipo_alerta;
    if (nivel_severidad) filtros.nivel_severidad = nivel_severidad;
    if (campo_id) filtros.campo_id = campo_id;

    const offset = (page - 1) * limit;

    const { count, rows: alertas } = await Alerta.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_alerta', 'DESC']],
      include: [
        {
          model: Campo,
          as: 'campo',
          attributes: ['id', 'nombre', 'tipo_cultivo']
        },
        {
          model: DeteccionPlaga,
          as: 'deteccion',
          include: [
            {
              model: require('../models').PlagaBase,
              as: 'plaga',
              attributes: ['nombre_comun', 'nombre_cientifico']
            }
          ]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        alertas: alertas,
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
 * GET /api/alertas/:id
 * Obtener una alerta por ID
 */
exports.obtenerAlerta = async (req, res, next) => {
  try {
    const { id } = req.params;

    const alerta = await Alerta.findByPk(id, {
      include: [
        { model: Campo, as: 'campo' },
        { model: DeteccionPlaga, as: 'deteccion' },
        { model: Vuelo, as: 'vuelo' }
      ]
    });

    if (!alerta) {
      throw createError('Alerta no encontrada', 404);
    }

    res.json({
      success: true,
      data: { alerta }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/alertas
 * Crear nueva alerta
 */
exports.crearAlerta = async (req, res, next) => {
  try {
    const {
      codigo_alerta,
      tipo_alerta,
      deteccion_id,
      campo_id,
      vuelo_id,
      titulo,
      descripcion,
      nivel_severidad,
      tiempo_actuacion_horas,
      destinatarios
    } = req.body;

    const nuevaAlerta = await Alerta.create({
      codigo_alerta: codigo_alerta || `ALT-${Date.now()}`,
      tipo_alerta,
      deteccion_id,
      campo_id,
      vuelo_id,
      titulo,
      descripcion,
      nivel_severidad: nivel_severidad || 'Media',
      fecha_alerta: new Date(),
      tiempo_actuacion_horas,
      destinatarios,
      estado: 'Activa'
    });

    res.status(201).json({
      success: true,
      message: 'Alerta creada exitosamente',
      data: { alerta: nuevaAlerta }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/alertas/:id
 * Actualizar alerta
 */
exports.actualizarAlerta = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const alerta = await Alerta.findByPk(id);

    if (!alerta) {
      throw createError('Alerta no encontrada', 404);
    }

    await alerta.update(datosActualizar);

    res.json({
      success: true,
      message: 'Alerta actualizada exitosamente',
      data: { alerta }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/alertas/:id/resolver
 * Resolver alerta
 */
exports.resolverAlerta = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { resuelto_por, acciones_tomadas, costo_intervencion } = req.body;

    const alerta = await Alerta.findByPk(id);

    if (!alerta) {
      throw createError('Alerta no encontrada', 404);
    }

    await alerta.update({
      estado: 'Resuelta',
      fecha_resolucion: new Date(),
      resuelto_por,
      acciones_tomadas,
      costo_intervencion
    });

    res.json({
      success: true,
      message: 'Alerta resuelta exitosamente',
      data: { alerta }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/alertas/:id
 * Eliminar alerta
 */
exports.eliminarAlerta = async (req, res, next) => {
  try {
    const { id } = req.params;

    const alerta = await Alerta.findByPk(id);

    if (!alerta) {
      throw createError('Alerta no encontrada', 404);
    }

    await alerta.destroy();

    res.json({
      success: true,
      message: 'Alerta eliminada exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/alertas/activas/resumen
 * Obtener resumen de alertas activas
 */
exports.obtenerResumenActivas = async (req, res, next) => {
  try {
    const alertasActivas = await Alerta.findAll({
      where: {
        estado: { [Op.in]: ['Activa', 'En seguimiento'] }
      },
      include: [
        { model: Campo, as: 'campo', attributes: ['id', 'nombre'] }
      ],
      order: [['nivel_severidad', 'DESC'], ['fecha_alerta', 'DESC']]
    });

    const resumen = {
      total: alertasActivas.length,
      criticas: alertasActivas.filter(a => a.nivel_severidad === 'Crítica').length,
      altas: alertasActivas.filter(a => a.nivel_severidad === 'Alta').length,
      medias: alertasActivas.filter(a => a.nivel_severidad === 'Media').length,
      bajas: alertasActivas.filter(a => a.nivel_severidad === 'Baja').length,
      alertas: alertasActivas
    };

    res.json({
      success: true,
      data: resumen
    });

  } catch (error) {
    next(error);
  }
};