
/**
 * ============================================
 * MODELO: LOG DEL SISTEMA
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const LogSistema = sequelize.define('logs_sistema', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  usuario_id: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'usuario',
      key: 'id'
    }
  },
  tipo_evento: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Ej: login, logout, crear_campo, etc.'
  },
  modulo: {
    type: DataTypes.STRING(100),
    allowNull: true,
    comment: 'Módulo del sistema donde ocurrió el evento'
  },
  descripcion: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ip_address: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  datos_adicionales: {
    type: DataTypes.JSON,
    allowNull: true,
    comment: 'Datos adicionales en formato JSON'
  }
}, {
  timestamps: true,
  createdAt: 'fecha_evento',
  updatedAt: false,
  tableName: 'logs_sistema',
  indexes: [
    { fields: ['fecha_evento'] },
    { fields: ['usuario_id'] },
    { fields: ['tipo_evento'] }
  ]
});

module.exports = LogSistema;