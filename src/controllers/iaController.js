/**
 * ============================================
 * CONTROLADOR DE INTELIGENCIA ARTIFICIAL
 * ============================================
 */

const fs = require('fs');
const { 
  consultarPlaga, 
  chat,
  analizarImagenPlaga, 
  generarRecomendacion, 
  verificarConexion 
} = require('../services/ollamaService');
const { PlagaBase } = require('../models');
const { createError } = require('../middlewares/errorHandler');
const { guardarArchivo } = require('../services/storageService');

/**
 * POST /api/ia/analizar-imagen
 * Analizar imagen de cultivo con IA
 */
exports.analizarImagen = async (req, res, next) => {
  try {
    if (!req.file) {
      throw createError('No se proporcionó imagen para analizar', 400);
    }

    const resultado = await analizarImagenPlaga(req.file.path);

    let imagenUrl = null;
    if (resultado.success) {
      const guardado = await guardarArchivo(req.file.path, 'analisis-ia');
      if (guardado.success) {
        imagenUrl = guardado.url;
      }
    }

    res.json({
      success: resultado.success,
      data: {
        analisis: resultado.analisis,
        imagenUrl: imagenUrl,
        modelo: resultado.modelo
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ia/describir-imagen
 * Describir contenido de imagen (alias de analizarImagen)
 */
exports.describirImagen = exports.analizarImagen;

/**
 * POST /api/ia/consultar
 * Consultar información sobre plagas
 */
exports.consultarSobrePlaga = async (req, res, next) => {
  try {
    const { pregunta, plaga_id } = req.body;

    if (!pregunta) {
      throw createError('La pregunta es requerida', 400);
    }

    let contexto = '';
    if (plaga_id) {
      const plaga = await PlagaBase.findByPk(plaga_id);
      if (plaga) {
        contexto = `
          Nombre común: ${plaga.nombre_comun}
          Nombre científico: ${plaga.nombre_cientifico || 'No disponible'}
          Tipo: ${plaga.tipo_plaga}
          Descripción: ${plaga.descripcion || 'No disponible'}
          Tratamiento químico: ${plaga.tratamiento_quimico || 'No disponible'}
          Tratamiento biológico: ${plaga.tratamiento_biologico || 'No disponible'}
        `;
      }
    }

    const resultado = await consultarPlaga(pregunta, contexto);

    res.json({
      success: true,
      data: resultado
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ia/chat
 * Chatbot interactivo con memoria de conversación
 */
exports.chatbot = async (req, res, next) => {
  try {
    const { mensaje, historial, imagen } = req.body;
    
    if (!mensaje && !imagen) {
      return res.status(400).json({ 
        success: false, 
        error: 'Debes proporcionar un mensaje o una imagen' 
      });
    }

    console.log('📨 Mensaje recibido en chatbot:', mensaje);
    
    // Si hay imagen, procesarla con LLaVA
    let mensajeFinal = mensaje;
    if (imagen) {
      console.log('🖼️ Procesando imagen...');
      try {
        const { analizarImagenPlaga } = require('../services/ollamaService');
        const analisis = await analizarImagenPlaga(imagen);
        if (analisis.success) {
          mensajeFinal = `[Análisis de imagen: ${analisis.analisis}]\n\nPregunta del agricultor: ${mensaje || '¿Qué plaga ves en esta imagen?'}`;
        }
      } catch (err) {
        console.error('Error analizando imagen:', err);
      }
    }

    // Consultar a Ollama
    const { chat } = require('../services/ollamaService');
    const resultado = await chat(mensajeFinal, historial || []);

    if (!resultado.success) {
      return res.status(503).json({
        success: false,
        error: 'Ollama no disponible',
        detalles: resultado.error
      });
    }

    res.json({
      success: true,
      data: {
        respuesta: resultado.respuesta,
        modelo: resultado.modelo,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Error en chatbot:', error);
    res.status(500).json({
      success: false,
      error: 'Error interno del servidor',
      detalles: error.message
    });
  }
};

/**
 * POST /api/ia/buscar-plaga-similar
 * Buscar plagas similares basándose en descripción
 */
exports.buscarPlagaSimilar = async (req, res, next) => {
  try {
    const { descripcion } = req.body;

    if (!descripcion) {
      throw createError('La descripción es requerida', 400);
    }

    const plagasDB = await PlagaBase.findAll({
      where: { activo: true },
      attributes: ['id', 'nombre_comun', 'nombre_cientifico', 'descripcion', 'tipo_plaga']
    });

    const palabrasClave = descripcion.toLowerCase().split(' ');
    const plagasEncontradas = plagasDB.filter(plaga => {
      const texto = `${plaga.nombre_comun} ${plaga.descripcion || ''} ${plaga.tipo_plaga || ''}`.toLowerCase();
      return palabrasClave.some(palabra => palabra.length > 3 && texto.includes(palabra));
    });

    res.json({
      success: true,
      data: {
        plagasEncontradas: plagasEncontradas.slice(0, 10),
        total: plagasEncontradas.length
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ia/generar-recomendacion
 * Generar recomendación de tratamiento
 */
exports.generarRecomendacion = async (req, res, next) => {
  try {
    const { plaga_id, severidad, area_afectada, cultivo, temperatura, humedad } = req.body;

    if (!plaga_id) {
      throw createError('El ID de la plaga es requerido', 400);
    }

    const plaga = await PlagaBase.findByPk(plaga_id);
    if (!plaga) {
      throw createError('Plaga no encontrada', 404);
    }

    const datosRecomendacion = {
      plaga_nombre: plaga.nombre_comun,
      tipo_plaga: plaga.tipo_plaga,
      severidad: severidad || 'Media',
      area_afectada: area_afectada || null,
      cultivo: cultivo || 'No especificado',
      temperatura: temperatura || null,
      humedad: humedad || null
    };

    const resultado = await generarRecomendacion(datosRecomendacion);

    res.json({
      success: true,
      data: {
        plaga: {
          id: plaga.id,
          nombre: plaga.nombre_comun,
          nombre_cientifico: plaga.nombre_cientifico
        },
        recomendacion: resultado.recomendacion,
        modelo: resultado.modelo
      }
    });

  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ia/verificar
 * Verificar estado de la conexión con IA
 */
exports.verificarEstado = async (req, res) => {
  const conectado = await verificarConexion();
  res.json({
    success: true,
    data: {
      ia_proveedor: 'Ollama (Local)',
      modelos: ['mistral', 'llava', 'llama3.2'],
      conectado: conectado,
      plan: 'Completamente gratuito y offline',
      instrucciones: conectado 
        ? '✅ Ollama está funcionando correctamente' 
        : '❌ Ejecuta "ollama serve" en tu terminal para activar la IA'
    }
  });
};