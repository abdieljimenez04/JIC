
/**
 * ============================================
 * MODELO: DRON
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Dron = sequelize.define('drones', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: {
      msg: 'Este código de dron ya existe'
    },
    validate: {
      notEmpty: { msg: 'El código del dron es requerido' }
    }
  },
  nombre: {
    type: DataTypes.STRING(50),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre del dron es requerido' }
    }
  },
  modelo: {
    type: DataTypes.STRING(50),
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('Disponible', 'En vuelo', 'Cargando', 'Mantenimiento', 'Fuera de servicio'),
    defaultValue: 'Disponible'
  },
  bateria_actual: {
    type: DataTypes.INTEGER,
    defaultValue: 100,
    validate: {
      min: 0,
      max: 100
    }
  },
  vuelos_totales: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  vuelos_hoy: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  horas_vuelo_totales: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0
  },
  ultima_ubicacion: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  fecha_ultimo_mantenimiento: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  proximo_mantenimiento: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  fecha_adquisicion: {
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
  tableName: 'drones',
  indexes: [
    { fields: ['estado'] },
    { fields: ['codigo'] }
  ]
});

module.exports = Dron;