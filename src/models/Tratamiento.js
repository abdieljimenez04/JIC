
/**
 * ============================================
 * MODELO: TRATAMIENTO
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Tratamiento = sequelize.define('tratamientos', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  deteccion_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'detecciones_plagas',
      key: 'id'
    }
  },
  alerta_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'alertas',
      key: 'id'
    }
  },
  campo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'campos',
      key: 'id'
    }
  },
  tipo_tratamiento: {
    type: DataTypes.ENUM('Químico', 'Biológico', 'Cultural', 'Mecánico', 'Integrado'),
    allowNull: false
  },
  productos_utilizados: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  dosis_aplicada: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  area_tratada_hectareas: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  fecha_aplicacion: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La fecha de aplicación es requerida' },
      isDate: { msg: 'Fecha inválida' }
    }
  },
  fecha_proxima_aplicacion: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  metodo_aplicacion: {
    type: DataTypes.STRING(200),
    allowNull: true,
    comment: 'Ej: Aspersión terrestre, Aspersión aérea, etc.'
  },
  equipo_utilizado: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  aplicado_por: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  condiciones_clima: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  costo_total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  efectividad: {
    type: DataTypes.ENUM('Pendiente', 'Baja', 'Media', 'Alta', 'Muy Alta'),
    defaultValue: 'Pendiente'
  },
  fecha_evaluacion: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'tratamientos',
  indexes: [
    { fields: ['fecha_aplicacion'] },
    { fields: ['deteccion_id'] },
    { fields: ['campo_id'] }
  ]
});

module.exports = Tratamiento;