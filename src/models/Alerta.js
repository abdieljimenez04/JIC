
/**
 * ============================================
 * MODELO: ALERTA
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Alerta = sequelize.define('alertas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo_alerta: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: {
      msg: 'Este código de alerta ya existe'
    }
  },
  tipo_alerta: {
    type: DataTypes.ENUM('Plaga', 'Estrés hídrico', 'Nutrición', 'Clima', 'Sistema', 'Otro'),
    allowNull: false
  },
  deteccion_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'detecciones_plagas',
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
  vuelo_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'vuelos',
      key: 'id'
    }
  },
  titulo: {
    type: DataTypes.STRING(200),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El título es requerido' }
    }
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  nivel_severidad: {
    type: DataTypes.ENUM('Baja', 'Media', 'Alta', 'Crítica'),
    defaultValue: 'Media'
  },
  estado: {
    type: DataTypes.ENUM('Activa', 'En seguimiento', 'Resuelta', 'Descartada'),
    defaultValue: 'Activa'
  },
  tiempo_actuacion_horas: {
    type: DataTypes.INTEGER,
    allowNull: true,
    comment: 'Tiempo máximo para actuar en horas'
  },
  fecha_alerta: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La fecha de alerta es requerida' },
      isDate: { msg: 'Fecha inválida' }
    }
  },
  fecha_resolucion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  resuelto_por: {
    type: DataTypes.STRING(200),
    allowNull: true
  },
  acciones_tomadas: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  costo_intervencion: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  notificado_via: {
    type: DataTypes.ENUM('Email', 'SMS', 'App', 'Todos'),
    defaultValue: 'App'
  },
  destinatarios: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'Lista de emails/teléfonos separados por comas'
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'alertas',
  indexes: [
    { fields: ['fecha_alerta'] },
    { fields: ['tipo_alerta'] },
    { fields: ['nivel_severidad'] },
    { fields: ['estado'] },
    { fields: ['campo_id'] }
  ]
});

module.exports = Alerta;