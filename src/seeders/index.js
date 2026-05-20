
/**
 * ============================================
 * EJECUTOR DE SEEDERS
 * ============================================

 */

require('dotenv').config();
const { sequelize } = require('../config/database');

// Importar seeders
const seedUsuarios = require('./01-usuarios.seeder');
const seedCampos = require('./02-campos.seeder');
const seedDrones = require('./03-drones.seeder');
const seedPlagas = require('./04-plagas-base.seeder');
const seedVuelos = require('./05-vuelos.seeder');

/**
 * Ejecutar todos los seeders
 */
const ejecutarSeeders = async () => {
  try {
    console.log('\n🌱 ============================================');
    console.log('🌱 INICIANDO PROCESO DE SEEDERS');
    console.log('🌱 ============================================\n');

    // Conectar a la base de datos
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos establecida\n');

    // Sincronizar modelos (sin eliminar datos existentes)
    await sequelize.sync({ alter: true });
    console.log('✅ Modelos sincronizados\n');

    // Ejecutar seeders en orden
    await seedUsuarios();
    await seedCampos();
    await seedDrones();
    await seedPlagas();
    await seedVuelos();

    console.log('\n✅ ============================================');
    console.log('✅ SEEDERS COMPLETADOS EXITOSAMENTE');
    console.log('✅ ============================================\n');

    console.log('📊 Resumen:');
    console.log('- 5 Usuarios creados');
    console.log('- 4 Campos creados');
    console.log('- 3 Drones creados');
    console.log('- 4 Plagas en base de datos');
    console.log('- 3 Vuelos creados\n');

    console.log('🎉 Tu base de datos está lista para usar!');
    console.log('🚀 Inicia el servidor con: npm run dev\n');

    process.exit(0);

  } catch (error) {
    console.error('\n❌ ============================================');
    console.error('❌ ERROR AL EJECUTAR SEEDERS');
    console.error('❌ ============================================\n');
    console.error(error);
    process.exit(1);
  }
};

// Ejecutar si se llama directamente
if (require.main === module) {
  ejecutarSeeders();
}

module.exports = ejecutarSeeders;