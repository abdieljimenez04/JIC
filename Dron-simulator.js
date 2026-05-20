/**
 * ============================================
 * SIMULADOR DE DRON - COMPLETO
 * Crea vuelos, detecciones y alertas
 * ============================================
 */

const axios = require('axios');

const API_URL = 'http://localhost:5000/api';
let token = null;

const TEST_USER = {
    email: 'admin@agridrone.com',
    password: 'admin123'
};

async function login() {
    try {
        console.log('🔐 Iniciando sesión...');
        const response = await axios.post(`${API_URL}/auth/login`, TEST_USER);
        
        if (response.data.success) {
            token = response.data.data.token;
            console.log('✅ Login exitoso');
            console.log(`   Token: ${token.substring(0, 50)}...\n`);
            return true;
        }
    } catch (error) {
        console.error('❌ Error en login:', error.response?.data?.message || error.message);
        return false;
    }
}

async function obtenerDrones() {
    try {
        const response = await axios.get(`${API_URL}/drones`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const drones = response.data.data?.drones || [];
        console.log(`📡 Drones encontrados: ${drones.length}`);
        return drones;
    } catch (error) {
        console.error('Error obteniendo drones:', error.response?.data?.message || error.message);
        return [];
    }
}

async function obtenerCampos() {
    try {
        const response = await axios.get(`${API_URL}/campos`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const campos = response.data.data?.campos || [];
        console.log(`🌾 Campos encontrados: ${campos.length}`);
        return campos;
    } catch (error) {
        console.error('Error obteniendo campos:', error.response?.data?.message || error.message);
        return [];
    }
}

async function crearVuelo(dronId, campoId) {
    try {
        const codigoVuelo = `SIM-${Date.now()}`;
        const vueloData = {
            codigo_vuelo: codigoVuelo,
            dron_id: dronId,
            campo_id: campoId,
            tipo_analisis: 'Detección de plagas',
            fecha_vuelo: new Date().toISOString(),
            estado: 'Programado'
        };
        
        console.log('   Datos enviados:', JSON.stringify(vueloData, null, 2));
        
        const response = await axios.post(`${API_URL}/vuelos`, vueloData, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        console.log('   Respuesta completa:', JSON.stringify(response.data, null, 2));
        
        if (response.data.success) {
            console.log(`   ✅ Vuelo creado: ${codigoVuelo}`);
            const vuelo = response.data.data.vuelo || response.data.data;
            console.log(`   ID del vuelo: ${vuelo.id}`);
            return vuelo;
        }
    } catch (error) {
        console.error(`   ❌ Error creando vuelo:`);
        if (error.response) {
            console.error(`   Status: ${error.response.status}`);
            console.error(`   Mensaje:`, error.response.data);
        } else {
            console.error(`   Error:`, error.message);
        }
        return null;
    }
}

async function crearDeteccion(vuelo, campoId) {
    try {
        const vueloId = vuelo.id || vuelo.vuelo_id;
        
        if (!vueloId) {
            console.error('   ❌ No se pudo obtener el ID del vuelo');
            return null;
        }
        
        // Obtener el ID de la plaga existente
        let plagaId = null;
        try {
            const plagasResponse = await axios.get(`${API_URL}/plagas`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            const plagas = plagasResponse.data.data?.plagas || [];
            if (plagas.length > 0) {
                plagaId = plagas[0].id;
                console.log(`   Usando plaga: ${plagas[0].nombre_comun} (ID: ${plagaId})`);
            } else {
                console.log('   ⚠️ No hay plagas registradas. La detección se creará sin plaga.');
            }
        } catch (error) {
            console.log('   ⚠️ No se pudo obtener la lista de plagas');
        }
        
        const deteccionData = {
            codigo_deteccion: `DET-${Date.now()}`,
            vuelo_id: vueloId,
            campo_id: campoId,
            sector_afectado: 'Sector Norte-Este',
            coordenadas_gps: '-9.0579,-78.6284',
            area_afectada_hectareas: 2.5,
            porcentaje_infestacion: 15,
            nivel_severidad: 'Media',
            confianza_ia: 85.5,
            fecha_deteccion: new Date().toISOString(),
            estado_deteccion: 'Nueva',
            prioridad: 'Alta',
            observaciones: 'Detección automática mediante simulador'
        };
        
        // Agregar plaga_id solo si existe
        if (plagaId) {
            deteccionData.plaga_id = plagaId;
        }

        console.log('   Enviando detección...');
        
        const response = await axios.post(`${API_URL}/detecciones`, deteccionData, {
            headers: { 
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });
        
        if (response.data.success) {
            console.log(`   🐛 Detección creada exitosamente`);
            return response.data.data;
        }
    } catch (error) {
        console.error(`   ❌ Error creando detección:`);
        if (error.response) {
            console.error(`   Status: ${error.response.status}`);
            console.error(`   Mensaje:`, error.response.data);
        } else {
            console.error(`   Error:`, error.message);
        }
        return null;
    }
}

async function crearAlerta(deteccionId, campoId, vueloId) {
    try {
        const alertaData = {
            codigo_alerta: `ALT-${Date.now()}`,
            titulo: 'Plaga Detectada: Gusano Cogollero',
            tipo_alerta: 'Plaga',
            nivel_severidad: 'Media',
            descripcion: 'Se ha detectado Gusano Cogollero en el campo Norte con un 15% de infestación.',
            deteccion_id: deteccionId,
            campo_id: campoId,
            vuelo_id: vueloId,
            fecha_alerta: new Date().toISOString(),
            estado: 'Activa',
            tiempo_actuacion_horas: 48,
            notificado_via: 'App'
        };

        const response = await axios.post(`${API_URL}/alertas`, alertaData, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        
        if (response.data.success) {
            console.log(`   ⚠️ Alerta creada: Plaga Detectada`);
            return response.data.data;
        }
    } catch (error) {
        console.error(`   ❌ Error creando alerta:`, error.response?.data?.message || error.message);
        return null;
    }
}

async function simularVueloDron() {
    console.log('\n🚁 ============================================');
    console.log('🚁 INICIANDO SIMULACIÓN DE VUELO DE DRON');
    console.log('🚁 ============================================\n');

    try {
        const loggedIn = await login();
        if (!loggedIn) return;
        
        const drones = await obtenerDrones();
        const campos = await obtenerCampos();
        
        if (drones.length === 0) {
            console.log('\n❌ No hay drones registrados.');
            return;
        }
        
        if (campos.length === 0) {
            console.log('\n❌ No hay campos registrados.');
            return;
        }
        
        const dron = drones[0];
        const campo = campos[0];
        
        console.log(`\n📡 Usando dron: ${dron.nombre} (ID: ${dron.id})`);
        console.log(`🌾 Usando campo: ${campo.nombre} (ID: ${campo.id})`);
        
        console.log(`\n✈️ Creando vuelo...`);
        const vuelo = await crearVuelo(dron.id, campo.id);
        
        if (!vuelo) {
            console.log('❌ No se pudo crear el vuelo');
            return;
        }
        
        console.log(`\n🔍 Analizando imágenes...`);
        // ✅ CORRECCIÓN AQUÍ: pasar vuelo (objeto) en lugar de vuelo.id
        const deteccion = await crearDeteccion(vuelo, campo.id);
        
        if (deteccion) {
            console.log(`\n⚠️ Generando alerta...`);
            await crearAlerta(deteccion.id, campo.id, vuelo.id);
        }
        
        console.log('\n✅ ============================================');
        console.log('✅ SIMULACIÓN COMPLETADA EXITOSAMENTE');
        console.log('✅ ============================================\n');
        console.log('📊 Puedes ver los resultados en:');
        console.log('   - Vuelos: http://localhost:5000/api/vuelos');
        console.log('   - Detecciones: http://localhost:5000/api/detecciones');
        console.log('   - Alertas: http://localhost:5000/api/alertas\n');

    } catch (error) {
        console.error('\n❌ Error en simulación:', error.message);
    }
}

simularVueloDron();