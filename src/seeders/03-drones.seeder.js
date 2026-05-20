
/**
 * ============================================
 * SEEDER: DRONES
 * ============================================
 * Crea drones de prueba
 * ============================================
 */

const { Dron } = require('../models');

const seedDrones = async () => {
  try {
    console.log('🚁 Creando drones de prueba...');

    const drones = [
      {
        codigo: 'ALPHA-01',
        nombre: 'Alpha-01',
        modelo: 'DJI Matrice 300 RTK',
        estado: 'Disponible',
        bateria_actual: 100,
        vuelos_totales: 47,
        vuelos_hoy: 0,
        horas_vuelo_totales: 125.50,
        fecha_ultimo_mantenimiento: '2024-07-01',
        proximo_mantenimiento: '2024-10-01',
        fecha_adquisicion: '2024-01-15',
        notas: 'Dron principal con cámara multiespectral'
      },
      {
        codigo: 'BETA-02',
        nombre: 'Beta-02',
        modelo: 'DJI Phantom 4 Multispectral',
        estado: 'Cargando',
        bateria_actual: 45,
        vuelos_totales: 32,
        vuelos_hoy: 1,
        horas_vuelo_totales: 78.25,
        fecha_ultimo_mantenimiento: '2024-06-15',
        proximo_mantenimiento: '2024-09-15',
        fecha_adquisicion: '2024-02-10',
        notas: 'Dron especializado en análisis NDVI'
      },
      {
        codigo: 'GAMMA-03',
        nombre: 'Gamma-03',
        modelo: 'DJI Agras T30',
        estado: 'Disponible',
        bateria_actual: 100,
        vuelos_totales: 15,
        vuelos_hoy: 0,
        horas_vuelo_totales: 35.00,
        fecha_ultimo_mantenimiento: '2024-07-15',
        proximo_mantenimiento: '2024-10-15',
        fecha_adquisicion: '2024-05-01',
        notas: 'Dron reciente para aplicación de tratamientos'
      }
    ];

    for (const dron of drones) {
      await Dron.findOrCreate({
        where: { codigo: dron.codigo },
        defaults: dron
      });
    }

    console.log('✅ Drones creados exitosamente\n');

  } catch (error) {
    console.error('❌ Error al crear drones:', error.message);
    throw error;
  }
};

module.exports = seedDrones;