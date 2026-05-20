
/**
 * ============================================
 * CONTROLADOR DE DRONES
 * ============================================
 
 */

const { Dron, Vuelo } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { Op } = require('sequelize') ;


/**
 * GET /api/drones
 * Obtener todos los drones
 */
exports.obtenerDrones = async (req, res, next) => {
  try {
    const { estado, activo, page = 1, limit = 10 } = req.query;

    const filtros = {};
    if (estado) filtros.estado = estado;
    if (activo !== undefined) filtros.activo = activo === 'true';

    const offset = (page - 1) * limit;

    const { count, rows: drones } = await Dron.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_creacion', 'DESC']]
    });

    res.json({
      success: true,
      data: {
        drones: drones,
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
 * GET /api/drones/:id
 * Obtener un dron por ID
 */
exports.obtenerDron = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dron = await Dron.findByPk(id, {
      include: [
        {
          model: Vuelo,
          as: 'vuelos',
          limit: 10,
          order: [['fecha_vuelo', 'DESC']]
        }
      ]
    });

    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    res.json({
      success: true,
      data: { dron }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/drones
 * Crear nuevo dron
 */
exports.crearDron = async (req, res, next) => {
  try {
    const {
      codigo,
      nombre,
      modelo,
      fecha_adquisicion,
      notas
    } = req.body;

    const nuevoDron = await Dron.create({
      codigo,
      nombre,
      modelo,
      fecha_adquisicion,
      notas
    });

    res.status(201).json({
      success: true,
      message: 'Dron creado exitosamente',
      data: { dron: nuevoDron }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/drones/:id
 * Actualizar dron
 */
exports.actualizarDron = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const dron = await Dron.findByPk(id);

    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    await dron.update(datosActualizar);

    res.json({
      success: true,
      message: 'Dron actualizado exitosamente',
      data: { dron }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/drones/:id
 * Eliminar dron (soft delete)
 */
exports.eliminarDron = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dron = await Dron.findByPk(id);

    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    await dron.update({ activo: false, estado: 'Fuera de servicio' });

    res.json({
      success: true,
      message: 'Dron eliminado exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/drones/:id/estado
 * Actualizar estado del dron
 */
exports.actualizarEstado = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { estado, bateria_actual, ultima_ubicacion } = req.body;

    const dron = await Dron.findByPk(id);

    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    const datosActualizar = {};
    if (estado) datosActualizar.estado = estado;
    if (bateria_actual !== undefined) datosActualizar.bateria_actual = bateria_actual;
    if (ultima_ubicacion) datosActualizar.ultima_ubicacion = ultima_ubicacion;

    await dron.update(datosActualizar);

    res.json({
      success: true,
      message: 'Estado del dron actualizado',
      data: { dron }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/drones/:id/estadisticas
 * Obtener estadísticas del dron
 */
exports.obtenerEstadisticas = async (req, res, next) => {
  try {
    const { id } = req.params;

    const dron = await Dron.findByPk(id);

    if (!dron) {
      throw createError('Dron no encontrado', 404);
    }

    const vuelosCompletados = await Vuelo.count({ 
      where: { dron_id: id, estado: 'Completado' } 
    });

    const vuelosEnCurso = await Vuelo.count({ 
      where: { dron_id: id, estado: { [Op.in]: ['Programado', 'En Vuelo'] } } 
    });

    res.json({
      success: true,
      data: {
        dron: {
          id: dron.id,
          nombre: dron.nombre,
          codigo: dron.codigo
        },
        estadisticas: {
          vuelos_totales: dron.vuelos_totales,
          vuelos_hoy: dron.vuelos_hoy,
          horas_vuelo_totales: dron.horas_vuelo_totales,
          vuelos_completados: vuelosCompletados,
          vuelos_en_curso: vuelosEnCurso,
          bateria_actual: dron.bateria_actual,
          estado_actual: dron.estado
        }
      }
    });

  } catch (error) {
    next(error);
  }
};