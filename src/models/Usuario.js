
/**
 * ============================================
 * MODELO: USUARIO
 * ============================================

 */

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const Usuario = sequelize.define('usuario', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  nombre_completo: {
    type: DataTypes.STRING(100),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'El nombre completo es requerido' },
      len: {
        args: [3, 100],
        msg: 'El nombre debe tener entre 3 y 100 caracteres'
      }
    }
  },
  email: {
    type: DataTypes.STRING(100),
    allowNull: false,
    unique: {
      msg: 'Este email ya está registrado'
    },
    validate: {
      isEmail: { msg: 'Email inválido' },
      notEmpty: { msg: 'El email es requerido' }
    }
  },
  telefono: {
    type: DataTypes.STRING(30),
    allowNull: true
  },
  rol: {
    type: DataTypes.ENUM('Administrador', 'Operador', 'Técnico', 'Agrónomo', 'Visor'),
    defaultValue: 'Visor',
    validate: {
      isIn: {
        args: [['Administrador', 'Operador', 'Técnico', 'Agrónomo', 'Visor']],
        msg: 'Rol inválido'
      }
    }
  },
  username: {
    type: DataTypes.STRING(50),
    allowNull: false,
    unique: {
      msg: 'Este nombre de usuario ya está en uso'
    },
    validate: {
      notEmpty: { msg: 'El username es requerido' },
      len: {
        args: [3, 50],
        msg: 'El username debe tener entre 3 y 50 caracteres'
      }
    }
  },
  password_hash: {
    type: DataTypes.STRING(255),
    allowNull: false,
    validate: {
      notEmpty: { msg: 'La contraseña es requerida' }
    }
  },
  ultimo_acceso: {
    type: DataTypes.DATE,
    allowNull: true
  },
  campos_asignados: {
    type: DataTypes.TEXT,
    allowNull: true,
    comment: 'IDs de campos asignados en formato JSON'
  },
  notificaciones_email: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  notificaciones_sms: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  activo: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  }
}, {
  timestamps: true,
  createdAt: 'fecha_creacion',
  updatedAt: 'fecha_actualizacion',
  tableName: 'usuario',
  indexes: [
    { fields: ['email'] },
    { fields: ['username'] }
  ],
  hooks: {
    /**
     * Hook: Antes de crear un usuario
     * Hashea la contraseña antes de guardarla
     */
    beforeCreate: async (usuario) => {
      if (usuario.password_hash) {
        const salt = await bcrypt.genSalt(10);
        usuario.password_hash = await bcrypt.hash(usuario.password_hash, salt);
      }
    },
    /**
     * Hook: Antes de actualizar un usuario
     * Hashea la contraseña si fue modificada
     */
    beforeUpdate: async (usuario) => {
      if (usuario.changed('password_hash')) {
        const salt = await bcrypt.genSalt(10);
        usuario.password_hash = await bcrypt.hash(usuario.password_hash, salt);
      }
    }
  }
});

/**
 * Método de instancia: Comparar contraseña
 * @param {string} password - Contraseña en texto plano
 * @returns {Promise} - true si coincide
 */
Usuario.prototype.compararPassword = async function(password) {
  return await bcrypt.compare(password, this.password_hash);
};

/**
 * Método de instancia: Obtener datos públicos (sin password)
 */
Usuario.prototype.toJSON = function() {
  const values = { ...this.get() };
  delete values.password_hash; // No exponer el hash
  return values;
};

module.exports = Usuario;