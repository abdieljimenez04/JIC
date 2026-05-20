
/**
 * ============================================
 * MODELO: HISTORIAL DE MONITOREO
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const HistorialMonitoreo = sequelize.define('historial_monitoreo', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  campo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'campos',
      key: 'id'
    }
  },
  fecha_registro: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La fecha de registro es requerida' },
      isDate: { msg: 'Fecha inválida' }
    }
  },
  ndvi_promedio: {
    type: DataTypes.DECIMAL(5, 3),
    allowNull: true
  },
  temperatura: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  humedad: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  precipitacion: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: true,
    comment: 'Precipitación en mm'
  },
  estado_cultivo: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  datos_satelitales: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Datos adicionales en formato JSON'
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: false,
  tableName: 'historial_monitoreo',
  indexes: [
    { fields: ['campo_id', 'fecha_registro'] }
  ]
});

module.exports = HistorialMonitoreo;