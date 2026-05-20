
/**
 * ============================================
 * CONTROLADOR DE CAMPOS
 * ============================================

 */

const { Campo, Vuelo, DeteccionPlaga, Alerta } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { obtenerClimaActual } = require('../services/climaService');
const { Op } = require('sequelize');

/**
 * GET /api/campos
 * Obtener todos los campos
 */
exports.obtenerCampos = async (req, res, next) => {
  try {
    const { activo, tipo_cultivo, estado_salud, page = 1, limit = 10 } = req.query;

    // Construir filtros
    const filtros = {};
    if (activo !== undefined) filtros.activo = activo === 'true';
    if (tipo_cultivo) filtros.tipo_cultivo = { [Op.like]: `%${tipo_cultivo}%` };
    if (estado_salud) filtros.estado_salud = estado_salud;

    // Calcular offset para paginación
    const offset = (page - 1) * limit;

    // Consultar campos con paginación
    const { count, rows: campos } = await Campo.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['fecha_creacion', 'DESC']],
      include: [
        {
          model: Vuelo,
          as: 'vuelos',
          attributes: ['id', 'codigo_vuelo', 'fecha_vuelo', 'estado'],
          limit: 5,
          separate: true,
          order: [['fecha_vuelo', 'DESC']]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        campos: campos,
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
 * GET /api/campos/:id
 * Obtener un campo por ID
 */
exports.obtenerCampo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campo = await Campo.findByPk(id, {
      include: [
        {
          model: Vuelo,
          as: 'vuelos',
          limit: 10,
          order: [['fecha_vuelo', 'DESC']]
        },
        {
          model: DeteccionPlaga,
          as: 'detecciones',
          limit: 5,
          order: [['fecha_deteccion', 'DESC']]
        },
        {
          model: Alerta,
          as: 'alertas',
          where: { estado: { [Op.in]: ['Activa', 'En seguimiento'] } },
          required: false,
          order: [['fecha_alerta', 'DESC']]
        }
      ]
    });

    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    res.json({
      success: true,
      data: {
        campo: campo
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/campos
 * Crear nuevo campo
 */
exports.crearCampo = async (req, res, next) => {
  try {
    const {
      nombre,
      tipo_cultivo,
      area_hectarea,
      etapa_cultivo,
      latitud,
      longitud,
      fecha_siembra,
      fecha_cosecha_estimada,
      notas
    } = req.body;

    // Obtener clima actual de las coordenadas
    const clima = await obtenerClimaActual(latitud, longitud);

    const nuevoCampo = await Campo.create({
      nombre,
      tipo_cultivo,
      area_hectarea,
      etapa_cultivo,
      latitud,
      longitud,
      temperatura_actual: clima.success ? clima.clima.temperatura : null,
      humedad_actual: clima.success ? clima.clima.humedad : null,
      clima_actual: clima.success ? clima.clima.descripcion : null,
      fecha_siembra,
      fecha_cosecha_estimada,
      notas
    });

    res.status(201).json({
      success: true,
      message: 'Campo creado exitosamente',
      data: {
        campo: nuevoCampo
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/campos/:id
 * Actualizar campo
 */
exports.actualizarCampo = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const campo = await Campo.findByPk(id);

    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Si se actualizan coordenadas, obtener nuevo clima
    if (datosActualizar.latitud && datosActualizar.longitud) {
      const clima = await obtenerClimaActual(datosActualizar.latitud, datosActualizar.longitud);
      if (clima.success) {
        datosActualizar.temperatura_actual = clima.clima.temperatura;
        datosActualizar.humedad_actual = clima.clima.humedad;
        datosActualizar.clima_actual = clima.clima.descripcion;
      }
    }

    await campo.update(datosActualizar);

    res.json({
      success: true,
      message: 'Campo actualizado exitosamente',
      data: {
        campo: campo
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/campos/:id
 * Eliminar campo (soft delete)
 */
exports.eliminarCampo = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campo = await Campo.findByPk(id);

    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Soft delete: solo marcar como inactivo
    await campo.update({ activo: false });

    res.json({
      success: true,
      message: 'Campo eliminado exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/campos/:id/actualizar-clima
 * Actualizar datos climáticos del campo
 */
exports.actualizarClima = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campo = await Campo.findByPk(id);

    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Obtener clima actualizado
    const clima = await obtenerClimaActual(campo.latitud, campo.longitud);

    if (!clima.success) {
      throw createError('Error al obtener datos del clima', 500);
    }

    // Actualizar campo
    await campo.update({
      temperatura_actual: clima.clima.temperatura,
      humedad_actual: clima.clima.humedad,
      clima_actual: clima.clima.descripcion
    });

    res.json({
      success: true,
      message: 'Datos climáticos actualizados',
      data: {
        campo: campo,
        climaCompleto: clima.clima
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/campos/:id/estadisticas
 * Obtener estadísticas del campo
 */
exports.obtenerEstadisticas = async (req, res, next) => {
  try {
    const { id } = req.params;

    const campo = await Campo.findByPk(id);

    if (!campo) {
      throw createError('Campo no encontrado', 404);
    }

    // Contar vuelos
    const totalVuelos = await Vuelo.count({ where: { campo_id: id } });
    const vuelosCompletados = await Vuelo.count({ 
      where: { campo_id: id, estado: 'Completado' } 
    });

    // Contar detecciones
    const totalDetecciones = await DeteccionPlaga.count({ where: { campo_id: id } });
    const deteccionesActivas = await DeteccionPlaga.count({ 
      where: { 
        campo_id: id, 
        estado_deteccion: { [Op.in]: ['Nueva', 'En Analisis', 'Confirmada', 'En tratamiento'] }
      } 
    });

    // Contar alertas
    const totalAlertas = await Alerta.count({ where: { campo_id: id } });
    const alertasActivas = await Alerta.count({ 
      where: { campo_id: id, estado: { [Op.in]: ['Activa', 'En seguimiento'] } } 
    });

    res.json({
      success: true,
      data: {
        campo: {
          id: campo.id,
          nombre: campo.nombre,
          area_hectarea: campo.area_hectarea
        },
        estadisticas: {
          vuelos: {
            total: totalVuelos,
            completados: vuelosCompletados
          },
          detecciones: {
            total: totalDetecciones,
            activas: deteccionesActivas
          },
          alertas: {
            total: totalAlertas,
            activas: alertasActivas
          }
        }
      }
    });

  } catch (error) {
    next(error);
  }
};