
/**
 * ============================================
 * CONTROLADOR DE TRATAMIENTOS
 * ============================================

 */

const { Tratamiento, DeteccionPlaga, Alerta, Campo } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { Op } = require('sequelize');

/**
 * GET /api/tratamientos
 * Obtener todos los tratamientos
 */
exports.obtenerTratamientos = async (req, res, next) => {
  try {
    const {
      tipo_tratamiento,
      efectividad,
      campo_id,
      fecha_desde,
      fecha_hasta,
      page = 1,
      limit = 10
    } = req.query;

    const filtros = {};
    if (tipo_tratamiento) filtros.tipo_tratamiento = tipo_tratamiento;
    if (efectividad) filtros.efectividad = efectividad;
    if (campo_id) filtros.campo_id = campo_id;

    if (fecha_desde && fecha_hasta) {
      filtros.fecha_aplicacion = {
        [Op.between]: [new Date(fecha_desde), new Date(fecha_hasta)]
      };
    }

    const offset = (page - 1) * limit;

    const { count, rows: tratamientos } = await Tratamiento.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_aplicacion', 'DESC']],
      include: [
        {
          model: DeteccionPlaga,
          as: 'deteccion',
          include: [
            {
              model: require('../models').PlagaBase,
              as: 'plaga',
              attributes: ['nombre_comun']
            }
          ]
        },
        {
          model: Campo,
          as: 'campo',
          attributes: ['id', 'nombre']
        }
      ]
    });

    res.json({
      success: true,
      data: {
        tratamientos: tratamientos,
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
 * GET /api/tratamientos/:id
 * Obtener un tratamiento por ID
 */
exports.obtenerTratamiento = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tratamiento = await Tratamiento.findByPk(id, {
      include: [
        { model: DeteccionPlaga, as: 'deteccion' },
        { model: Alerta, as: 'alerta' },
        { model: Campo, as: 'campo' }
      ]
    });

    if (!tratamiento) {
      throw createError('Tratamiento no encontrado', 404);
    }

    res.json({
      success: true,
      data: { tratamiento }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/tratamientos
 * Registrar nuevo tratamiento
 */
exports.crearTratamiento = async (req, res, next) => {
  try {
    const {
      deteccion_id,
      alerta_id,
      campo_id,
      tipo_tratamiento,
      productos_utilizados,
      dosis_aplicada,
      area_tratada_hectareas,
      fecha_aplicacion,
      fecha_proxima_aplicacion,
      metodo_aplicacion,
      equipo_utilizado,
      aplicado_por,
      condiciones_clima,
      costo_total,
      observaciones
    } = req.body;

    const nuevoTratamiento = await Tratamiento.create({
      deteccion_id,
      alerta_id,
      campo_id,
      tipo_tratamiento,
      productos_utilizados,
      dosis_aplicada,
      area_tratada_hectareas,
      fecha_aplicacion: fecha_aplicacion || new Date(),
      fecha_proxima_aplicacion,
      metodo_aplicacion,
      equipo_utilizado,
      aplicado_por,
      condiciones_clima,
      costo_total,
      observaciones,
      efectividad: 'Pendiente'
    });

    // Actualizar estado de la detección
    if (deteccion_id) {
      await DeteccionPlaga.update(
        { estado_deteccion: 'En tratamiento' },
        { where: { id: deteccion_id } }
      );
    }

    // Actualizar estado de la alerta
    if (alerta_id) {
      await Alerta.update(
        { estado: 'En seguimiento' },
        { where: { id: alerta_id } }
      );
    }

    res.status(201).json({
      success: true,
      message: 'Tratamiento registrado exitosamente',
      data: { tratamiento: nuevoTratamiento }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/tratamientos/:id
 * Actualizar tratamiento
 */
exports.actualizarTratamiento = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const tratamiento = await Tratamiento.findByPk(id);

    if (!tratamiento) {
      throw createError('Tratamiento no encontrado', 404);
    }

    await tratamiento.update(datosActualizar);

    res.json({
      success: true,
      message: 'Tratamiento actualizado exitosamente',
      data: { tratamiento }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/tratamientos/:id/evaluar
 * Evaluar efectividad del tratamiento
 */
exports.evaluarTratamiento = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { efectividad, observaciones } = req.body;

    if (!efectividad) {
      throw createError('La efectividad es requerida', 400);
    }

    const tratamiento = await Tratamiento.findByPk(id);

    if (!tratamiento) {
      throw createError('Tratamiento no encontrado', 404);
    }

    await tratamiento.update({
      efectividad,
      fecha_evaluacion: new Date(),
      observaciones: observaciones || tratamiento.observaciones
    });

    // Si el tratamiento fue efectivo, marcar la detección como controlada
    if (efectividad === 'Alta' || efectividad === 'Muy Alta') {
      if (tratamiento.deteccion_id) {
        await DeteccionPlaga.update(
          { estado_deteccion: 'Controlada' },
          { where: { id: tratamiento.deteccion_id } }
        );
      }
      if (tratamiento.alerta_id) {
        await Alerta.update(
          { estado: 'Resuelta' },
          { where: { id: tratamiento.alerta_id } }
        );
      }
    }

    res.json({
      success: true,
      message: 'Tratamiento evaluado exitosamente',
      data: { tratamiento }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/tratamientos/:id
 * Eliminar tratamiento
 */
exports.eliminarTratamiento = async (req, res, next) => {
  try {
    const { id } = req.params;

    const tratamiento = await Tratamiento.findByPk(id);

    if (!tratamiento) {
      throw createError('Tratamiento no encontrado', 404);
    }

    await tratamiento.destroy();

    res.json({
      success: true,
      message: 'Tratamiento eliminado exitosamente'
    });

  } catch (error) {
    next(error);
  }
};