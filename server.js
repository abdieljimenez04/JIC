/**
 * ============================================
 * AGRIDRONE MONITOR - SERVIDOR PRINCIPAL
 * ============================================
 * Punto de entrada del backend
 * Puerto: 5000
 * Autor: Sistema AgriDrone
 * ============================================
 */

// Importar dependencias necesarias
require("dotenv").config(); // Cargar variables de entorno desde .env
const app = require("./src/app"); // Importar la aplicación Express configurada
const { sequelize } = require("./src/config/database"); // Importar conexión a la base de datos

// Obtener el puerto desde variables de entorno o usar 5000 por defecto
const PORT = process.env.PORT || 5000;

/**
 * Función principal para iniciar el servidor
 * - Sincroniza la base de datos con Sequelize
 * - Inicia el servidor Express en el puerto especificado
 */
const startServer = async () => {
  try {
    // ====================================
    // 1. PROBAR CONEXIÓN A LA BASE DE DATOS
    // ====================================
    console.log("Verificando conexión a la base de datos...");
    await sequelize.authenticate();
    console.log("Conexión a MySQL establecida correctamente");

    // ====================================
    // 2. SINCRONIZAR MODELOS CON LA BASE DE DATOS
    // ====================================
    // alter: true -> Actualiza las tablas si hay cambios en los modelos
    // force: false -> NO elimina las tablas existentes (usar true solo en desarrollo)
    console.log("Sincronizando modelos con la base de datos...");
    await sequelize.sync({ alter: true });
    console.log("Modelos sincronizados correctamente");

    // ====================================
    // 3. INICIAR SERVIDOR EXPRESS
    // ====================================
    app.listen(PORT, () => {
      console.log("");
      console.log("============================================");
      console.log("Servidor AgriDrone iniciado correctamente");
      console.log("============================================");
      console.log("Puerto: " + PORT);
      console.log("Entorno: " + (process.env.NODE_ENV || "development"));
      console.log("URL Local: http://localhost:" + PORT);
      console.log("Documentación API: http://localhost:" + PORT + "/api/docs");
      console.log("============================================");
      console.log("");
    });

  } catch (error) {
    // ====================================
    // MANEJO DE ERRORES AL INICIAR
    // ====================================
    console.error("Error al iniciar el servidor:");
    console.error(error.message);
    
    // Si hay error de conexión a base de datos, mostrar detalles
    if (error.name === "SequelizeConnectionError") {
      console.error("");
      console.error("ERROR DE CONEXIÓN A LA BASE DE DATOS");
      console.error("Verifica que:");
      console.error("1. MySQL esté instalado y corriendo");
      console.error("2. Las credenciales en .env sean correctas");
      console.error("3. La base de datos 'agridrone_monitor' exista");
      console.error("");
      console.error("Puedes crearla con: CREATE DATABASE agridrone_monitor;");
    }
    
    // Salir del proceso con código de error
    process.exit(1);
  }
};

/**
 * Manejo de señales de terminación
 * Cierra las conexiones correctamente al detener el servidor
 */
process.on("SIGINT", async () => {
  console.log("");
  console.log("Recibida señal de interrupción (CTRL+C)");
  console.log("Cerrando conexiones...");
  
  try {
    // Cerrar conexión a la base de datos
    await sequelize.close();
    console.log("Conexión a la base de datos cerrada");
    console.log("Servidor detenido correctamente");
    console.log("");
    process.exit(0);
  } catch (error) {
    console.error("Error al cerrar conexiones:", error.message);
    process.exit(1);
  }
});

/**
 * Manejo de errores no capturados
 * Evita que el servidor se caiga por errores inesperados
 */
process.on("unhandledRejection", (error) => {
  console.error("Error no manejado (Promise Rejection):", error);
  // En producción, podrías querer cerrar el servidor aquí
});

process.on("uncaughtException", (error) => {
  console.error("Error no capturado (Exception):", error);
  // En producción, deberías cerrar el servidor aquí
  process.exit(1);
});

// ====================================
// INICIAR EL SERVIDOR
// ====================================
startServer();
