/**
 * ============================================
 * TEST DE CLOUDINARY
 * ============================================
 */

require('dotenv').config();
const cloudinary = require('cloudinary').v2;

// Configurar con tus NUEVAS credenciales
cloudinary.config({
  cloud_name: 'duok0ke3a',
  api_key: '366861356325885',
  api_secret: '2VT-3j--g9_o0544doSENkAYKGU',
  secure: true
});

console.log('🧪 ============================================');
console.log('🧪 PROBANDO CLOUDINARY');
console.log('🧪 ============================================\n');

async function probarCloudinary() {
  try {
    // 1. Verificar conexión
    console.log('1️⃣ Verificando conexión...');
    const pingResult = await cloudinary.api.ping();
    console.log('   ✅ Conexión exitosa:', pingResult.status);
    console.log();

    // 2. Obtener información de la cuenta
    console.log('2️⃣ Información de tu cuenta Cloudinary:');
    const usage = await cloudinary.api.usage();
    console.log('   📊 Espacio usado:', (usage.storage.used_bytes / 1024 / 1024).toFixed(2), 'MB');
    console.log('   📦 Recursos totales:', usage.resources);
    console.log('   💾 Almacenamiento disponible: 25 GB (plan gratuito)');
    console.log();

    // 3. Listar carpetas existentes
    console.log('3️⃣ Carpetas en tu Cloudinary:');
    try {
      const folders = await cloudinary.api.root_folders();
      if (folders.folders.length > 0) {
        folders.folders.forEach(folder => {
          console.log(`   📁 ${folder.name}`);
        });
      } else {
        console.log('   📁 No hay carpetas aún (se crearán automáticamente)');
      }
    } catch (error) {
      console.log('   📁 No hay carpetas aún (se crearán automáticamente)');
    }
    console.log();

    console.log('✅ ============================================');
    console.log('✅ CLOUDINARY CONFIGURADO CORRECTAMENTE');
    console.log('✅ ============================================\n');
    console.log('📋 Próximos pasos:');
    console.log('   1. Las imágenes se guardarán automáticamente en Cloudinary');
    console.log('   2. Carpetas que se crearán:');
    console.log('      - agridrone/campos');
    console.log('      - agridrone/vuelos');
    console.log('      - agridrone/plagas');
    console.log('      - agridrone/drones');
    console.log('   3. Puedes ver tus imágenes en: https://console.cloudinary.com/console/c-366861356325885\n');

  } catch (error) {
    console.error('❌ Error al conectar con Cloudinary:');
    console.error('   Mensaje:', error.message);
    console.error('\n💡 Verifica que:');
    console.error('   1. Cloud Name: duok0ke3a');
    console.error('   2. API Key: 366861356325885');
    console.error('   3. API Secret: 2VT-3j--g9_o0544doSENkAYKGU');
  }
}

probarCloudinary();