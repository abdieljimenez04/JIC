
/**
 * ============================================
 * CONTROLADOR DE PLAGAS BASE
 * ============================================
 
 */

const { PlagaBase, SintomaPlaga, DeteccionPlaga } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { Op } = require('sequelize');

/**
 * GET /api/plagas
 * Obtener todas las plagas de la base de datos
 */
exports.obtenerPlagas = async (req, res, next) => {
  try {
    const { 
      tipo_plaga, 
      severidad_potencial, 
      cultivo,
      buscar,
      page = 1, 
      limit = 10 
    } = req.query;

    const filtros = { activo: true };
    
    if (tipo_plaga) filtros.tipo_plaga = tipo_plaga;
    if (severidad_potencial) filtros.severidad_potencial = severidad_potencial;
    if (cultivo) {
      filtros.cultivos_afectados = {
        [Op.like]: `%${cultivo}%`
      };
    }
    if (buscar) {
      filtros[Op.or] = [
        { nombre_comun: { [Op.like]: `%${buscar}%` } },
        { nombre_cientifico: { [Op.like]: `%${buscar}%` } },
        { descripcion: { [Op.like]: `%${buscar}%` } }
      ];
    }

    const offset = (page - 1) * limit;

    const { count, rows: plagas } = await PlagaBase.findAndCountAll({
      where: filtros,
      limit: parseInt(limit),
      offset: offset,
      order: [['nombre_comun', 'ASC']],
      include: [
        {
          model: SintomaPlaga,
          as: 'sintomas',
          order: [['orden', 'ASC']]
        }
      ]
    });

    res.json({
      success: true,
      data: {
        plagas: plagas,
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
 * GET /api/plagas/:id
 * Obtener una plaga por ID
 */
exports.obtenerPlaga = async (req, res, next) => {
  try {
    const { id } = req.params;

    const plaga = await PlagaBase.findByPk(id, {
      include: [
        {
          model: SintomaPlaga,
          as: 'sintomas',
          order: [['orden', 'ASC']]
        },
        {
          model: DeteccionPlaga,
          as: 'detecciones',
          limit: 5,
          order: [['fecha_deteccion', 'DESC']]
        }
      ]
    });

    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    res.json({
      success: true,
      data: { plaga }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/plagas
 * Crear nueva plaga en la base de datos
 */
exports.crearPlaga = async (req, res, next) => {
  try {
    const {
      nombre_comun,
      nombre_cientifico,
      tipo_plaga,
      cultivos_afectados,
      temporada_comun,
      severidad_potencial,
      descripcion,
      ciclo_vida,
      condiciones_favorables,
      rango_temperatura,
      rango_humedad,
      datos_espectrales,
      tratamiento_quimico,
      tratamiento_biologico,
      tratamiento_cultural,
      productos_recomendados,
      plagas_asociadas,
      impacto_economico,
      costo_control_ha,
      perdida_potencial_ha,
      tiempo_actuacion_horas,
      sintomas
    } = req.body;

    const nuevaPlaga = await PlagaBase.create({
      nombre_comun,
      nombre_cientifico,
      tipo_plaga,
      cultivos_afectados,
      temporada_comun,
      severidad_potencial,
      descripcion,
      ciclo_vida,
      condiciones_favorables,
      rango_temperatura,
      rango_humedad,
      datos_espectrales,
      tratamiento_quimico,
      tratamiento_biologico,
      tratamiento_cultural,
      productos_recomendados,
      plagas_asociadas,
      impacto_economico,
      costo_control_ha,
      perdida_potencial_ha,
      tiempo_actuacion_horas
    });

    // Crear síntomas si se proporcionaron
    if (sintomas && Array.isArray(sintomas)) {
      for (let i = 0; i < sintomas.length; i++) {
        await SintomaPlaga.create({
          plaga_id: nuevaPlaga.id,
          descripcion: sintomas[i].descripcion,
          tipo_sintoma: sintomas[i].tipo_sintoma || 'Visual',
          severidad: sintomas[i].severidad || 'Moderado',
          orden: i
        });
      }
    }

    // Recargar con síntomas
    const plagaCompleta = await PlagaBase.findByPk(nuevaPlaga.id, {
      include: [{ model: SintomaPlaga, as: 'sintomas' }]
    });

    res.status(201).json({
      success: true,
      message: 'Plaga creada exitosamente',
      data: { plaga: plagaCompleta }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/plagas/:id
 * Actualizar plaga
 */
exports.actualizarPlaga = async (req, res, next) => {
  try {
    const { id } = req.params;
    const datosActualizar = req.body;

    const plaga = await PlagaBase.findByPk(id);

    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    await plaga.update(datosActualizar);

    res.json({
      success: true,
      message: 'Plaga actualizada exitosamente',
      data: { plaga }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/plagas/:id
 * Eliminar plaga (soft delete)
 */
exports.eliminarPlaga = async (req, res, next) => {
  try {
    const { id } = req.params;

    const plaga = await PlagaBase.findByPk(id);

    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    await plaga.update({ activo: false });

    res.json({
      success: true,
      message: 'Plaga eliminada exitosamente'
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/plagas/:id/sintomas
 * Agregar síntoma a una plaga
 */
exports.agregarSintoma = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { descripcion, tipo_sintoma, severidad } = req.body;

    const plaga = await PlagaBase.findByPk(id);

    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    // Obtener el siguiente orden
    const maxOrden = await SintomaPlaga.max('orden', { where: { plaga_id: id } }) || 0;

    const nuevoSintoma = await SintomaPlaga.create({
      plaga_id: id,
      descripcion,
      tipo_sintoma: tipo_sintoma || 'Visual',
      severidad: severidad || 'Moderado',
      orden: maxOrden + 1
    });

    res.status(201).json({
      success: true,
      message: 'Síntoma agregado exitosamente',
      data: { sintoma: nuevoSintoma }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/plagas/sintomas/:sintomaId
 * Eliminar síntoma
 */
exports.eliminarSintoma = async (req, res, next) => {
  try {
    const { sintomaId } = req.params;

    const sintoma = await SintomaPlaga.findByPk(sintomaId);

    if (!sintoma) {
      throw createError('Síntoma no encontrado', 404);
    }

    await sintoma.destroy();

    res.json({
      success: true,
      message: 'Síntoma eliminado exitosamente'
    });

  } catch (error) {
    next(error);
  }
};