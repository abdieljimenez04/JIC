
/**
 * ============================================
 * SEEDER: CAMPOS
 * ============================================

 */

const { Campo } = require('../models');

const seedCampos = async () => {
  try {
    console.log('🌾 Creando campos de prueba...');

    const campos = [
      {
        nombre: 'Campo Norte - Maíz',
        tipo_cultivo: 'Maíz',
        area_hectarea: 25.50,
        etapa_cultivo: 'Floración',
        latitud: 9.0579,
        longitud: -79.6284,
        temperatura_actual: 28.5,
        humedad_actual: 65,
        clima_actual: 'Soleado',
        estado_salud: 'Saludable',
        fecha_siembra: '2024-06-15',
        fecha_cosecha_estimada: '2024-10-15',
        notas: 'Campo principal de maíz, con sistema de riego automatizado'
      },
      {
        nombre: 'Campo Sur - Soja',
        tipo_cultivo: 'Soja',
        area_hectarea: 18.30,
        etapa_cultivo: 'Llenado de vainas',
        latitud: 9.0680,
        longitud: -79.6350,
        temperatura_actual: 26.0,
        humedad_actual: 72,
        clima_actual: 'Nublado',
        estado_salud: 'Alerta',
        fecha_siembra: '2024-05-20',
        fecha_cosecha_estimada: '2024-09-20',
        notas: 'Se detectaron síntomas de roya asiática en sector noreste'
      },
      {
        nombre: 'Campo Este - Arroz',
        tipo_cultivo: 'Arroz',
        area_hectarea: 30.00,
        etapa_cultivo: 'Macollamiento',
        latitud: 9.0500,
        longitud: -79.6200,
        temperatura_actual: 29.0,
        humedad_actual: 80,
        clima_actual: 'Parcialmente nublado',
        estado_salud: 'Saludable',
        fecha_siembra: '2024-07-01',
        fecha_cosecha_estimada: '2024-11-01',
        notas: 'Campo con buen drenaje y control de malezas'
      },
      {
        nombre: 'Campo Oeste - Papa',
        tipo_cultivo: 'Papa',
        area_hectarea: 12.75,
        etapa_cultivo: 'Tuberización',
        latitud: 9.0600,
        longitud: -79.6400,
        temperatura_actual: 24.0,
        humedad_actual: 68,
        clima_actual: 'Soleado',
        estado_salud: 'Saludable',
        fecha_siembra: '2024-06-01',
        fecha_cosecha_estimada: '2024-10-01',
        notas: 'Variedad Única, primera siembra en esta parcela'
      }
    ];

    for (const campo of campos) {
      await Campo.findOrCreate({
        where: { nombre: campo.nombre },
        defaults: campo
      });
    }

    console.log('✅ Campos creados exitosamente\n');

  } catch (error) {
    console.error('❌ Error al crear campos:', error.message);
    throw error;
  }
};

module.exports = seedCampos;