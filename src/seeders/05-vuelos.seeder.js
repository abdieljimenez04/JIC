
/**
 * ============================================
 * SEEDER: VUELOS
 * ============================================

 */

const { Vuelo, Dron, Campo } = require('../models');

const seedVuelos = async () => {
  try {
    console.log('✈️ Creando vuelos de prueba...');

    // Obtener IDs de drones y campos
    const drones = await Dron.findAll({ limit: 3 });
    const campos = await Campo.findAll({ limit: 4 });

    if (drones.length === 0 || campos.length === 0) {
      console.log('⚠️ No hay drones o campos para crear vuelos');
      return;
    }

    const vuelos = [
      {
        codigo_vuelo: 'VUELO-001-2024',
        dron_id: drones[0].id,
        campo_id: campos[0].id,
        tipo_analisis: 'Detección de plagas',
        fecha_vuelo: new Date('2024-08-23T08:30:00'),
        duracion_minutos: 45,
        area_cubierta_hectarea: 25.50,
        imagenes_capturadas: 156,
        temperatura_ambiente: 24.0,
        humedad_ambiente: 65.0,
        velocidad_viento: 5.2,
        condiciones_clima: 'Soleado',
        bateria_inicial: 100,
        bateria_final: 78,
        altitud_promedio: 50.0,
        velocidad_promedio: 12.5,
        estado: 'Completado'
      },
      {
        codigo_vuelo: 'VUELO-002-2024',
        dron_id: drones[1].id,
        campo_id: campos[1].id,
        tipo_analisis: 'Monitoreo general',
        fecha_vuelo: new Date('2024-08-22T09:15:00'),
        duracion_minutos: 38,
        area_cubierta_hectarea: 18.30,
        imagenes_capturadas: 134,
        temperatura_ambiente: 26.0,
        humedad_ambiente: 72.0,
        velocidad_viento: 3.8,
        condiciones_clima: 'Nublado',
        bateria_inicial: 100,
        bateria_final: 65,
        altitud_promedio: 45.0,
        velocidad_promedio: 11.0,
        estado: 'Completado'
      },
      {
        codigo_vuelo: 'VUELO-003-2024',
        dron_id: drones[0].id,
        campo_id: campos[2].id,
        tipo_analisis: 'Análisis NDVI',
        fecha_vuelo: new Date('2024-08-24T14:00:00'),
        estado: 'Programado',
        temperatura_ambiente: 29.0,
        humedad_ambiente: 68.0,
        velocidad_viento: 4.5,
        condiciones_clima: 'Parcialmente nublado',
        bateria_inicial: 100
      }
    ];

    for (const vuelo of vuelos) {
      await Vuelo.findOrCreate({
        where: { codigo_vuelo: vuelo.codigo_vuelo },
        defaults: vuelo
      });
    }

    console.log('✅ Vuelos creados exitosamente\n');

  } catch (error) {
    console.error('❌ Error al crear vuelos:', error.message);
    throw error;
  }
};

module.exports = seedVuelos;