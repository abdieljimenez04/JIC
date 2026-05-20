
/**
 * ============================================
 * SERVICIO DE DATOS CLIMÁTICOS
 * ============================================

 */

const axios = require('axios');

// URL base de OpenWeatherMap API
const BASE_URL = 'https://api.openweathermap.org/data/2.5';
const API_KEY = process.env.OPENWEATHER_API_KEY;

/**
 * Obtener clima actual por coordenadas
 * 
 * @param {number} latitud - Latitud del lugar
 * @param {number} longitud - Longitud del lugar
 * @returns {Promise} - Datos del clima actual
 */
const obtenerClimaActual = async (latitud, longitud) => {
  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        lat: latitud,
        lon: longitud,
        appid: API_KEY,
        units: 'metric', // Celsius
        lang: 'es'       // Español
      }
    });

    const data = response.data;

    return {
      success: true,
      clima: {
        temperatura: Math.round(data.main.temp),
        sensacionTermica: Math.round(data.main.feels_like),
        temperaturaMin: Math.round(data.main.temp_min),
        temperaturaMax: Math.round(data.main.temp_max),
        humedad: data.main.humidity,
        presion: data.main.pressure,
        descripcion: data.weather[0].description,
        icono: data.weather[0].icon,
        viento: {
          velocidad: data.wind.speed,
          direccion: data.wind.deg
        },
        nubes: data.clouds.all,
        visibilidad: data.visibility,
        fechaHora: new Date(data.dt * 1000).toISOString()
      },
      ubicacion: {
        nombre: data.name,
        pais: data.sys.country,
        coordenadas: {
          latitud: data.coord.lat,
          longitud: data.coord.lon
        }
      }
    };

  } catch (error) {
    console.error('Error al obtener clima:', error.response?.data || error.message);
    return {
      success: false,
      error: 'Error al obtener datos del clima',
      detalles: error.message
    };
  }
};

/**
 * Obtener pronóstico del clima (5 días)
 * 
 * @param {number} latitud - Latitud del lugar
 * @param {number} longitud - Longitud del lugar
 * @returns {Promise} - Pronóstico de 5 días
 */
const obtenerPronostico = async (latitud, longitud) => {
  try {
    const response = await axios.get(`${BASE_URL}/forecast`, {
      params: {
        lat: latitud,
        lon: longitud,
        appid: API_KEY,
        units: 'metric',
        lang: 'es'
      }
    });

    const data = response.data;

    // Procesar los datos del pronóstico
    const pronostico = data.list.map(item => ({
      fechaHora: new Date(item.dt * 1000).toISOString(),
      temperatura: Math.round(item.main.temp),
      temperaturaMin: Math.round(item.main.temp_min),
      temperaturaMax: Math.round(item.main.temp_max),
      humedad: item.main.humidity,
      descripcion: item.weather[0].description,
      icono: item.weather[0].icon,
      viento: {
        velocidad: item.wind.speed,
        direccion: item.wind.deg
      },
      probabilidadLluvia: item.pop * 100, // Probabilidad de precipitación
      lluvia: item.rain ? item.rain['3h'] || 0 : 0
    }));

    return {
      success: true,
      pronostico: pronostico,
      ubicacion: {
        nombre: data.city.name,
        pais: data.city.country,
        coordenadas: {
          latitud: data.city.coord.lat,
          longitud: data.city.coord.lon
        }
      }
    };

  } catch (error) {
    console.error('Error al obtener pronóstico:', error.response?.data || error.message);
    return {
      success: false,
      error: 'Error al obtener pronóstico del clima',
      detalles: error.message
    };
  }
};

/**
 * Analizar condiciones favorables para plagas
 * Basado en temperatura y humedad
 * 
 * @param {object} clima - Datos del clima
 * @returns {object} - Análisis de riesgo
 */
const analizarCondicionesParaPlagas = (clima) => {
  const { temperatura, humedad } = clima;

  let riesgo = 'Bajo';
  let mensaje = '';
  const alertas = [];

  // Condiciones generales favorables para plagas
  // Temperatura entre 20-30°C y humedad > 60%
  if (temperatura >= 20 && temperatura <= 30 && humedad > 60) {
    riesgo = 'Alto';
    mensaje = 'Condiciones muy favorables para el desarrollo de plagas';
    alertas.push('Temperatura y humedad en rangos óptimos para plagas');
  } else if (temperatura >= 15 && temperatura <= 35 && humedad > 50) {
    riesgo = 'Medio';
    mensaje = 'Condiciones moderadamente favorables para plagas';
  } else {
    riesgo = 'Bajo';
    mensaje = 'Condiciones poco favorables para plagas';
  }

  // Alertas específicas
  if (humedad > 80) {
    alertas.push('Humedad muy alta: Riesgo de hongos y enfermedades foliares');
  }

  if (temperatura > 30) {
    alertas.push('Temperatura elevada: Posible estrés hídrico en cultivos');
  }

  if (temperatura < 10) {
    alertas.push('Temperatura baja: Posible estrés por frío en cultivos sensibles');
  }

  return {
    riesgo: riesgo,
    mensaje: mensaje,
    alertas: alertas,
    recomendaciones: generarRecomendaciones(riesgo, temperatura, humedad)
  };
};

/**
 * Generar recomendaciones según condiciones climáticas
 */
const generarRecomendaciones = (riesgo, temperatura, humedad) => {
  const recomendaciones = [];

  if (riesgo === 'Alto') {
    recomendaciones.push('Incrementar frecuencia de monitoreo');
    recomendaciones.push('Considerar aplicación preventiva de tratamientos');
    recomendaciones.push('Revisar sistemas de drenaje');
  }

  if (humedad > 70) {
    recomendaciones.push('Mejorar ventilación en cultivos bajo cobertura');
    recomendaciones.push('Evitar riego en las próximas horas');
  }

  if (temperatura > 32) {
    recomendaciones.push('Asegurar riego adecuado');
    recomendaciones.push('Considerar aplicaciones en horas de menor temperatura');
  }

  return recomendaciones;
};

/**
 * Obtener datos históricos (últimas 24 horas)
 * Nota: Requiere suscripción de pago en OpenWeatherMap
 * Por ahora retorna mock data
 */
const obtenerDatosHistoricos = async (latitud, longitud) => {
  // Esta funcionalidad requiere API de pago
  // Por ahora retornamos estructura de ejemplo
  return {
    success: false,
    error: 'Los datos históricos requieren suscripción de pago',
    nota: 'Considera actualizar tu plan en OpenWeatherMap para acceder a esta función'
  };
};

module.exports = {
  obtenerClimaActual,
  obtenerPronostico,
  analizarCondicionesParaPlagas,
  obtenerDatosHistoricos
};