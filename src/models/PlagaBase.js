
/**
 * ============================================
 * MODELO: PLAGA BASE
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const PlagaBase = sequelize.define('plaga_base', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre_comun: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre común es requerido' }
    }
  },
  nombre_cientifico: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  tipo_plaga: {
    type: DataTypes.ENUM('Insecto', 'Hongo', 'Bacteria', 'Virus', 'Maleza', 'Ácaro', 'Nematodo'),
    allowNull: false
  },
  cultivos_afectados: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Lista de cultivos afectados separados por comas'
  },
  temporada_comun: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  severidad_potencial: {
    type: DataTypes.ENUM('Baja', 'Media', 'Alta', 'Crítica'),
    defaultValue: 'Media'
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ciclo_vida: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  condiciones_favorables: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  rango_temperatura: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Ej: 20-30°C'
  },
  rango_humedad: {
    type: DataTypes.STRING(50),
    allowNull: true,
    comment: 'Ej: 60-80%'
  },
  datos_espectrales: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Características espectrales para detección'
  },
  tratamiento_quimico: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tratamiento_biologico: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  tratamiento_cultural: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  productos_recomendados: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  plagas_asociadas: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  impacto_economico: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  costo_control_ha: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  perdida_potencial_ha: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  tiempo_actuacion_horas: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Tiempo máximo para actuar'
  },
  imagen_referencia: {
    type: DataTypes.STRING(255),
    allowNull: true
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'plaga_base',
  indexes: [
    { fields: ['nombre_comun'] },
    { fields: ['tipo_plaga'] },
    { fields: ['severidad_potencial'] }
  ]
});

module.exports = PlagaBase;