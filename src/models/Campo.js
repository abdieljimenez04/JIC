
/**
 * ============================================
 * MODELO: CAMPO
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Campo = sequelize.define('campos', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre: {
    type: DataTypes.STRING(30),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del campo es requerido' }
    }
  },
  tipo_cultivo: {
    type: DataTypes.STRING(40),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El tipo de cultivo es requerido' }
    }
  },
  area_hectarea: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false,
    validate: {
      min: {
        args: [0.01],
        msg: 'El área debe ser mayor a 0'
      }
    }
  },
  etapa_cultivo: {
    type: DataTypes.STRING(40),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La etapa del cultivo es requerida' }
    }
  },
  latitud: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false,
    validate: {
      min: -90,
      max: 90
    }
  },
  longitud: {
    type: DataTypes.DECIMAL(10, 6),
    allowNull: false,
    validate: {
      min: -180,
      max: 180
    }
  },
  temperatura_actual: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  humedad_actual: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  clima_actual: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  estado_salud: {
    type: DataTypes.ENUM('Saludable', 'Alerta', 'Critico'),
    defaultValue: 'Saludable'
  },
  fecha_siembra: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fecha_cosecha_estimada: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  notas: {
    type: DataTypes.TEXT,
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
  tableName: 'campos',
  indexes: [
    { fields: ['tipo_cultivo'] },
    { fields: ['estado_salud'] },
    { fields: ['fecha_siembra'] }
  ]
});

module.exports = Campo;