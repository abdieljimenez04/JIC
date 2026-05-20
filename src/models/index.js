
/**
 * ============================================
 * ÍNDICE DE MODELOS Y RELACIONES
 * ============================================

 */

const Usuario = require('./Usuario');
const Campo = require('./Campo');
const Dron = require('./Dron');
const Vuelo = require('./Vuelo');
const PlagaBase = require('./PlagaBase');
const DeteccionPlaga = require('./DeteccionPlaga');
const Alerta = require('./Alerta');
const Tratamiento = require('./Tratamiento');
const HistorialMonitoreo = require('./HistorialMonitoreo');
const SintomaPlaga = require('./SintomaPlaga');
const LogSistema = require('./LogSistema');

// ====================================
// DEFINIR RELACIONES ENTRE MODELOS
// ====================================

/**
 * RELACIONES DE VUELO
 */
// Un vuelo pertenece a un dron
Vuelo.belongsTo(Dron, {
  foreignKey: 'dron_id',
  as: 'dron'
});

// Un dron tiene muchos vuelos
Dron.hasMany(Vuelo, {
  foreignKey: 'dron_id',
  as: 'vuelos'
});

// Un vuelo pertenece a un campo
Vuelo.belongsTo(Campo, {
  foreignKey: 'campo_id',
  as: 'campo'
});

// Un campo tiene muchos vuelos
Campo.hasMany(Vuelo, {
  foreignKey: 'campo_id',
  as: 'vuelos'
});

/**
 * RELACIONES DE DETECCIÓN DE PLAGAS
 */
// Una detección pertenece a un vuelo
DeteccionPlaga.belongsTo(Vuelo, {
  foreignKey: 'vuelo_id',
  as: 'vuelo'
});

// Un vuelo tiene muchas detecciones
Vuelo.hasMany(DeteccionPlaga, {
  foreignKey: 'vuelo_id',
  as: 'detecciones'
});

// Una detección pertenece a un campo
DeteccionPlaga.belongsTo(Campo, {
  foreignKey: 'campo_id',
  as: 'campo'
});

// Un campo tiene muchas detecciones
Campo.hasMany(DeteccionPlaga, {
  foreignKey: 'campo_id',
  as: 'detecciones'
});

// Una detección pertenece a una plaga base
DeteccionPlaga.belongsTo(PlagaBase, {
  foreignKey: 'plaga_id',
  as: 'plaga'
});

// Una plaga base tiene muchas detecciones
PlagaBase.hasMany(DeteccionPlaga, {
  foreignKey: 'plaga_id',
  as: 'detecciones'
});

/**
 * RELACIONES DE ALERTAS
 */
// Una alerta puede pertenecer a una detección
Alerta.belongsTo(DeteccionPlaga, {
  foreignKey: 'deteccion_id',
  as: 'deteccion'
});

// Una detección puede tener muchas alertas
DeteccionPlaga.hasMany(Alerta, {
  foreignKey: 'deteccion_id',
  as: 'alertas'
});

// Una alerta pertenece a un campo
Alerta.belongsTo(Campo, {
  foreignKey: 'campo_id',
  as: 'campo'
});

// Un campo tiene muchas alertas
Campo.hasMany(Alerta, {
  foreignKey: 'campo_id',
  as: 'alertas'
});

// Una alerta puede pertenecer a un vuelo
Alerta.belongsTo(Vuelo, {
  foreignKey: 'vuelo_id',
  as: 'vuelo'
});

// Un vuelo puede tener muchas alertas
Vuelo.hasMany(Alerta, {
  foreignKey: 'vuelo_id',
  as: 'alertas'
});

/**
 * RELACIONES DE TRATAMIENTOS
 */
// Un tratamiento pertenece a una detección
Tratamiento.belongsTo(DeteccionPlaga, {
  foreignKey: 'deteccion_id',
  as: 'deteccion'
});

// Una detección puede tener muchos tratamientos
DeteccionPlaga.hasMany(Tratamiento, {
  foreignKey: 'deteccion_id',
  as: 'tratamientos'
});

// Un tratamiento puede pertenecer a una alerta
Tratamiento.belongsTo(Alerta, {
  foreignKey: 'alerta_id',
  as: 'alerta'
});

// Una alerta puede tener muchos tratamientos
Alerta.hasMany(Tratamiento, {
  foreignKey: 'alerta_id',
  as: 'tratamientos'
});

// Un tratamiento pertenece a un campo
Tratamiento.belongsTo(Campo, {
  foreignKey: 'campo_id',
  as: 'campo'
});

// Un campo tiene muchos tratamientos
Campo.hasMany(Tratamiento, {
  foreignKey: 'campo_id',
  as: 'tratamientos'
});

/**
 * RELACIONES DE HISTORIAL DE MONITOREO
 */
// Un historial pertenece a un campo
HistorialMonitoreo.belongsTo(Campo, {
  foreignKey: 'campo_id',
  as: 'campo'
});

// Un campo tiene muchos registros de historial
Campo.hasMany(HistorialMonitoreo, {
  foreignKey: 'campo_id',
  as: 'historial'
});

/**
 * RELACIONES DE SÍNTOMAS DE PLAGAS
 */
// Un síntoma pertenece a una plaga
SintomaPlaga.belongsTo(PlagaBase, {
  foreignKey: 'plaga_id',
  as: 'plaga'
});

// Una plaga tiene muchos síntomas
PlagaBase.hasMany(SintomaPlaga, {
  foreignKey: 'plaga_id',
  as: 'sintomas'
});

/**
 * RELACIONES DE LOGS DEL SISTEMA
 */
// Un log puede pertenecer a un usuario
LogSistema.belongsTo(Usuario, {
  foreignKey: 'usuario_id',
  as: 'usuario'
});

// Un usuario tiene muchos logs
Usuario.hasMany(LogSistema, {
  foreignKey: 'usuario_id',
  as: 'logs'
});

// ====================================
// EXPORTAR TODOS LOS MODELOS
// ====================================
module.exports = {
  Usuario,
  Campo,
  Dron,
  Vuelo,
  PlagaBase,
  DeteccionPlaga,
  Alerta,
  Tratamiento,
  HistorialMonitoreo,
  SintomaPlaga,
  LogSistema
};