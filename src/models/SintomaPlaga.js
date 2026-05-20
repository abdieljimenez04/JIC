
/**
 * ============================================
 * MODELO: SÍNTOMA DE PLAGA
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SintomaPlaga = sequelize.define('sintomas_plagas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  plaga_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'plaga_base',
      key: 'id'
    }
  },
  descripcion: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La descripción del síntoma es requerida' }
    }
  },
  orden: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: 'Orden de visualización'
  },
  tipo_sintoma: {
    type: DataTypes.ENUM('Visual', 'Físico', 'Comportamental'),
    defaultValue: 'Visual'
  },
  severidad: {
    type: DataTypes.ENUM('Leve', 'Moderado', 'Severo'),
    defaultValue: 'Moderado'
  }
}, {
  timestamps: false,
  tableName: 'sintomas_plagas',
  indexes: [
    { fields: ['plaga_id'] }
  ]
});

module.exports = SintomaPlaga;