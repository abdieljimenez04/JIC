
/**
 * ============================================
 * SEEDER: USUARIOS
 * ============================================
 
 */

const { Usuario } = require('../models');

const seedUsuarios = async () => {
  try {
    console.log('📝 Creando usuarios de prueba...');

    const usuarios = [
      {
        nombre_completo: 'Administrador del Sistema',
        email: 'admin@agridrone.com',
        username: 'admin',
        password_hash: 'admin123',
        rol: 'Administrador',
        telefono: '+507 6000-0001',
        notificaciones_email: true,
        notificaciones_sms: true
      },
      {
        nombre_completo: 'Juan Pérez',
        email: 'operador@agridrone.com',
        username: 'operador',
        password_hash: 'operador123',
        rol: 'Operador',
        telefono: '+507 6000-0002',
        notificaciones_email: true
      },
      {
        nombre_completo: 'María González',
        email: 'agronomo@agridrone.com',
        username: 'agronomo',
        password_hash: 'agronomo123',
        rol: 'Agrónomo',
        telefono: '+507 6000-0003',
        notificaciones_email: true
      },
      {
        nombre_completo: 'Carlos Rodríguez',
        email: 'tecnico@agridrone.com',
        username: 'tecnico',
        password_hash: 'tecnico123',
        rol: 'Técnico',
        telefono: '+507 6000-0004'
      },
      {
        nombre_completo: 'Ana Torres',
        email: 'visor@agridrone.com',
        username: 'visor',
        password_hash: 'visor123',
        rol: 'Visor',
        telefono: '+507 6000-0005'
      }
    ];

    for (const usuario of usuarios) {
      await Usuario.findOrCreate({
        where: { email: usuario.email },
        defaults: usuario
      });
    }

    console.log('✅ Usuarios creados exitosamente');
    console.log('\n📋 Credenciales de prueba:');
    console.log('- Admin: admin@agridrone.com / admin123');
    console.log('- Operador: operador@agridrone.com / operador123');
    console.log('- Agrónomo: agronomo@agridrone.com / agronomo123');
    console.log('- Técnico: tecnico@agridrone.com / tecnico123');
    console.log('- Visor: visor@agridrone.com / visor123\n');

  } catch (error) {
    console.error('❌ Error al crear usuarios:', error.message);
    throw error;
  }
};

module.exports = seedUsuarios;