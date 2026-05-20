
/**
 * ============================================
 * CONFIGURACIÓN DE BASE DE DATOS MYSQL
 * ============================================

 */

const { Sequelize } = require('sequelize');

/**
 
 */
const sequelize = new Sequelize(
  process.env.DB_NAME || 'agridrone_monitor',  // Nombre de la base de datos
  process.env.DB_USER || 'root',               // Usuario de MySQL
  process.env.DB_PASSWORD || '',               // Contraseña de MySQL
  {
    host: process.env.DB_HOST || 'localhost',  // Host de MySQL
    port: process.env.DB_PORT || 3306,         // Puerto de MySQL
    dialect: 'mysql',                          // Dialecto: mysql, postgres, sqlite, mssql
    
    /**
     * Logging: Mostrar queries SQL en consola
     * - false: No mostrar queries (producción)
     * - console.log: Mostrar todas las queries (desarrollo)
     */
    logging: process.env.NODE_ENV === 'production' ? false : console.log,
    
    /**
     * Pool de conexiones
     * Administra múltiples conexiones a la base de datos
     */
    pool: {
      max: 10,        // Máximo número de conexiones en el pool
      min: 0,         // Mínimo número de conexiones en el pool
      acquire: 30000, // Tiempo máximo (ms) para obtener conexión antes de error
      idle: 10000     // Tiempo máximo (ms) que una conexión puede estar inactiva
    },
    
    /**
     * Configuración de zona horaria
     * Ajusta según tu ubicación
     */
    timezone: '-05:00', // Zona horaria de Panamá (UTC-5)
    
    /**
   
     */
    define: {
      timestamps: true,        // Habilitar timestamps automáticos
      underscored: false,      // Usar camelCase en lugar de snake_case
      freezeTableName: true,   // Usar el nombre exacto de la tabla (sin pluralizar)
      charset: 'utf8mb4',      // Soporte para emojis y caracteres especiales
      collate: 'utf8mb4_unicode_ci'
    }
  }
);

/**
 * Función para probar la conexión a la base de datos
 
 */
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Conexión a la base de datos establecida correctamente');
    return true;
  } catch (error) {
    console.error('❌ Error al conectar a la base de datos:', error.message);
    return false;
  }
};

/**
 * Función para cerrar la conexión a la base de datos
 * Se debe llamar al detener el servidor
 */
const closeConnection = async () => {
  try {
    await sequelize.close();
    console.log('✅ Conexión a la base de datos cerrada');
  } catch (error) {
    console.error('❌ Error al cerrar la conexión:', error.message);
  }
};

// Exportar instancia de Sequelize y funciones útiles
module.exports = {
  sequelize,
  testConnection,
  closeConnection,
  Sequelize // Exportar también el constructor para tipos de datos
};