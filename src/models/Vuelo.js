
/**
 * ============================================
 * MODELO: VUELO
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Vuelo = sequelize.define('vuelos', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo_vuelo: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: {
      msg: 'Este código de vuelo ya existe'
    },
    validate: {
      notEmpty: { msg: 'El código del vuelo es requerido' }
    }
  },
  dron_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'drones',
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
  tipo_analisis: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El tipo de análisis es requerido' }
    }
  },
  fecha_vuelo: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La fecha del vuelo es requerida' },
      isDate: { msg: 'Fecha inválida' }
    }
  },
  duracion_minutos: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0
    }
  },
  area_cubierta_hectarea: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  imagenes_capturadas: {
    type: DataTypes.INTEGER,
    defaultValue: 0
  },
  temperatura_ambiente: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  humedad_ambiente: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  velocidad_viento: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  condiciones_clima: {
    type: DataTypes.STRING(100),
    allowNull: true
  },
  bateria_inicial: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  bateria_final: {
    type: DataTypes.INTEGER,
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  altitud_promedio: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: true
  },
  velocidad_promedio: {
    type: DataTypes.DECIMAL(6, 2),
    allowNull: true
  },
  estado: {
    type: DataTypes.ENUM('Programado', 'En Vuelo', 'Completado', 'Cancelado', 'Fallido'),
    defaultValue: 'Programado'
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  ruta_imagenes: {
    type: DataTypes.STRING(255),
    allowNull: true,
    comment: 'Ruta o URL de las imágenes capturadas'
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'vuelos',
  indexes: [
    { fields: ['fecha_vuelo'] },
    { fields: ['estado'] },
    { fields: ['dron_id'] },
    { fields: ['campo_id'] },
    { fields: ['codigo_vuelo'] }
  ]
});

module.exports = Vuelo;