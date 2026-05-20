
/**
 * ============================================
 * MODELO: DETECCIÓN DE PLAGA
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const DeteccionPlaga = sequelize.define('detecciones_plagas', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  codigo_deteccion: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: {
      msg: 'Este código de detección ya existe'
    }
  },
  vuelo_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'vuelos',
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
  plaga_id: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'plaga_base',
      key: 'id'
    }
  },
  sector_afectado: {
    type: DataTypes.STRING(150),
    allowNull: true
  },
  coordenadas_gps: {
    type: DataTypes.STRING(150),
    allowNull: true,
    comment: 'Formato: lat,long'
  },
  area_afectada_hectareas: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: true
  },
  porcentaje_infestacion: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    validate: {
      min: 0,
      max: 100
    }
  },
  nivel_severidad: {
    type: DataTypes.ENUM('Baja', 'Media', 'Alta', 'Critica'),
    defaultValue: 'Media'
  },
  estado_deteccion: {
    type: DataTypes.ENUM('Nueva', 'En Analisis', 'Confirmada', 'En tratamiento', 'Controlada', 'Falsa alarma'),
    defaultValue: 'Nueva'
  },
  confianza_ia: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true,
    comment: 'Porcentaje de confianza de la IA (0-100)',
    validate: {
      min: 0,
      max: 100
    }
  },
  fecha_deteccion: {
    type: DataTypes.DATE,
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La fecha de detección es requerida' },
      isDate: { msg: 'Fecha inválida' }
    }
  },
  fecha_confirmacion: {
    type: DataTypes.DATE,
    allowNull: true
  },
  ndvi_valor: {
    type: DataTypes.DECIMAL(5, 3),
    allowNull: true,
    comment: 'Valor NDVI en el área afectada'
  },
  datos_espectrales_detectados: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  temperatura_deteccion: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  humedad_deteccion: {
    type: DataTypes.DECIMAL(5, 2),
    allowNull: true
  },
  imagenes_evidencia: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'URLs de imágenes separadas por comas'
  },
  prioridad: {
    type: DataTypes.ENUM('Baja', 'Medio', 'Alta', 'Urgente'),
    defaultValue: 'Medio'
  },
  observaciones: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'detecciones_plagas',
  indexes: [
    { fields: ['fecha_deteccion'] },
    { fields: ['nivel_severidad'] },
    { fields: ['estado_deteccion'] },
    { fields: ['campo_id'] },
    { fields: ['plaga_id'] },
    { fields: ['codigo_deteccion'] }
  ]
});

module.exports = DeteccionPlaga;