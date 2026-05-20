/**
 * ============================================
 * CONTROLADOR DE DASHBOARD
 * ============================================

 */

const { 
  Campo, 
  Dron, 
  Vuelo, 
  DeteccionPlaga, 
  Alerta, 
  Tratamiento,
  PlagaBase 
} = require('../models');
const { Op } = require('sequelize');
const { sequelize } = require('../config/database');

/**
 * GET /api/dashboard/metricas
 * Obtener métricas principales del dashboard
 */
exports.obtenerMetricas = async (req, res, next) => {
  try {
    // Contar totales
    const totalCampos = await Campo.count({ where: { activo: true } });
    const totalDrones = await Dron.count({ where: { activo: true } });
    const totalVuelos = await Vuelo.count();
    const vuelosCompletados = await Vuelo.count({ where: { estado: 'Completado' } });
    
    // Alertas activas
    const alertasActivas = await Alerta.count({
      where: { estado: { [Op.in]: ['Activa', 'En seguimiento'] } }
    });
    
    // Detecciones activas
    const deteccionesActivas = await DeteccionPlaga.count({
      where: { estado_deteccion: { [Op.notIn]: ['Controlada', 'Falsa alarma'] } }
    });

    // Drones disponibles
    const dronesDisponibles = await Dron.count({
      where: { estado: 'Disponible', activo: true }
    });

    // Campos en alerta
    const camposEnAlerta = await Campo.count({
      where: { estado_salud: { [Op.in]: ['Alerta', 'Critico'] } }
    });

    res.json({
      success: true,
      data: {
        campos: {
          total: totalCampos,
          saludables: totalCampos - camposEnAlerta,
          enAlerta: camposEnAlerta
        },
        drones: {
          total: totalDrones,
          disponibles: dronesDisponibles,
          enVuelo: await Dron.count({ where: { estado: 'En vuelo' } }),
          enMantenimiento: await Dron.count({ where: { estado: 'Mantenimiento' } })
        },
        vuelos: {
          total: totalVuelos,
          completados: vuelosCompletados,
          programados: await Vuelo.count({ where: { estado: 'Programado' } }),
          enCurso: await Vuelo.count({ where: { estado: 'En Vuelo' } })
        },
        alertas: {
          activas: alertasActivas,
          criticas: await Alerta.count({ 
            where: { 
              estado: { [Op.in]: ['Activa', 'En seguimiento'] },
              nivel_severidad: 'Crítica'
            }
          }),
          altas: await Alerta.count({ 
            where: { 
              estado: { [Op.in]: ['Activa', 'En seguimiento'] },
              nivel_severidad: 'Alta'
            }
          })
        },
        detecciones: {
          activas: deteccionesActivas,
          total: await DeteccionPlaga.count(),
          controladas: await DeteccionPlaga.count({ 
            where: { estado_deteccion: 'Controlada' } 
          })
        }
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/actividad-reciente
 * Obtener actividad reciente del sistema
 */
exports.obtenerActividadReciente = async (req, res, next) => {
  try {
    const { dias = 7 } = req.query;
    const fechaDesde = new Date();
    fechaDesde.setDate(fechaDesde.getDate() - parseInt(dias));

    // Vuelos recientes
    const vuelosRecientes = await Vuelo.findAll({
      where: {
        fecha_vuelo: { [Op.gte]: fechaDesde }
      },
      limit: 10,
      order: [['fecha_vuelo', 'DESC']],
      include: [
        { model: Dron, as: 'dron', attributes: ['nombre', 'codigo'] },
        { model: Campo, as: 'campo', attributes: ['nombre'] }
      ]
    });

    // Detecciones recientes
    const deteccionesRecientes = await DeteccionPlaga.findAll({
      where: {
        fecha_deteccion: { [Op.gte]: fechaDesde }
      },
      limit: 10,
      order: [['fecha_deteccion', 'DESC']],
      include: [
        { model: PlagaBase, as: 'plaga', attributes: ['nombre_comun'] },
        { model: Campo, as: 'campo', attributes: ['nombre'] }
      ]
    });

    // Alertas recientes
    const alertasRecientes = await Alerta.findAll({
      where: {
        fecha_alerta: { [Op.gte]: fechaDesde }
      },
      limit: 10,
      order: [['fecha_alerta', 'DESC']],
      include: [
        { model: Campo, as: 'campo', attributes: ['nombre'] }
      ]
    });

    res.json({
      success: true,
      data: {
        vuelos: vuelosRecientes,
        detecciones: deteccionesRecientes,
        alertas: alertasRecientes
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/estadisticas-plagas
 * Obtener estadísticas de plagas detectadas
 */
exports.obtenerEstadisticasPlagas = async (req, res, next) => {
  try {
    // Plagas más detectadas
    const plagasMasDetectadas = await DeteccionPlaga.findAll({
      attributes: [
        'plaga_id',
        [sequelize.fn('COUNT', sequelize.col('plaga_id')), 'total_detecciones']
      ],
      group: ['plaga_id'],
      order: [[sequelize.literal('total_detecciones'), 'DESC']],
      limit: 10,
      include: [
        {
          model: PlagaBase,
          as: 'plaga',
          attributes: ['nombre_comun', 'nombre_cientifico', 'tipo_plaga', 'severidad_potencial']
        }
      ]
    });

    // Detecciones por nivel de severidad
    const porSeveridad = await DeteccionPlaga.findAll({
      attributes: [
        'nivel_severidad',
        [sequelize.fn('COUNT', sequelize.col('nivel_severidad')), 'total']
      ],
      group: ['nivel_severidad']
    });

    // Detecciones por estado
    const porEstado = await DeteccionPlaga.findAll({
      attributes: [
        'estado_deteccion',
        [sequelize.fn('COUNT', sequelize.col('estado_deteccion')), 'total']
      ],
      group: ['estado_deteccion']
    });

    res.json({
      success: true,
      data: {
        plagasMasDetectadas: plagasMasDetectadas,
        porSeveridad: porSeveridad,
        porEstado: porEstado
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/dashboard/estadisticas-vuelos
 * Obtener estadísticas de vuelos
 */
exports.obtenerEstadisticasVuelos = async (req, res, next) => {
  try {
    const { periodo = 30 } = req.query;
    const fechaDesde = new Date();
    fechaDesde.setDate(fechaDesde.getDate() - parseInt(periodo));

    // Vuelos por día
    const vuelosPorDia = await Vuelo.findAll({
      attributes: [
        [sequelize.fn('DATE', sequelize.col('fecha_vuelo')), 'fecha'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'total']
      ],
      where: {
        fecha_vuelo: { [Op.gte]: fechaDesde }
      },
      group: [sequelize.fn('DATE', sequelize.col('fecha_vuelo'))],
      order: [[sequelize.fn('DATE', sequelize.col('fecha_vuelo')), 'ASC']]
    });

    // Vuelos por dron
    const vuelosPorDron = await Vuelo.findAll({
      attributes: [
        'dron_id',
        [sequelize.fn('COUNT', sequelize.col('vuelos.id')), 'total_vuelos'],
        [sequelize.fn('SUM', sequelize.col('duracion_minutos')), 'total_minutos']
      ],
      where: {
        estado: 'Completado'
      },
      group: ['dron_id'],
      include: [
        {
          model: Dron,
          as: 'dron',
          attributes: ['nombre', 'codigo']
        }
      ]
    });

    // Promedio de duración
    const promedioDuracion = await Vuelo.findOne({
      attributes: [
        [sequelize.fn('AVG', sequelize.col('duracion_minutos')), 'promedio']
      ],
      where: {
        estado: 'Completado',
        duracion_minutos: { [Op.not]: null }
      }
    });

    res.json({
      success: true,
      data: {
        vuelosPorDia: vuelosPorDia,
        vuelosPorDron: vuelosPorDron,
        promedioDuracion: promedioDuracion?.dataValues.promedio || 0
      }
    });

  } catch (error) {
    next(error);
  }
};