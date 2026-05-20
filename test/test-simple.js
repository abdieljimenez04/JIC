const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function test() {
    console.log('=== INICIANDO TEST ===\n');
    
    try {
        // 1. Probar conexión al backend
        console.log('1. Verificando backend...');
        const health = await axios.get('http://localhost:5000/');
        console.log('   ✅ Backend responde:', health.data.message || 'OK');
    } catch (error) {
        console.log('   ❌ Backend no responde. ¿Está corriendo npm run dev?');
        console.log('   Error:', error.message);
        return;
    }
    
    try {
        // 2. Probar login
        console.log('\n2. Probando login...');
        const loginRes = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin@agridrone.com',
            password: 'admin123'
        });
        
        console.log('   Respuesta completa:', JSON.stringify(loginRes.data, null, 2));
        
        if (loginRes.data && loginRes.data.success) {
            const token = loginRes.data.data.token;
            console.log('   ✅ Login exitoso');
            console.log('   Token:', token);
            
            // 3. Probar obtener drones
            console.log('\n3. Obteniendo drones...');
            const dronesRes = await axios.get(`${API_URL}/drones`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('   Drones:', JSON.stringify(dronesRes.data, null, 2));
            
            // 4. Probar obtener campos
            console.log('\n4. Obteniendo campos...');
            const camposRes = await axios.get(`${API_URL}/campos`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            console.log('   Campos:', JSON.stringify(camposRes.data, null, 2));
            
        } else {
            console.log('   ❌ Login falló:', loginRes.data);
        }
        
    } catch (error) {
        console.log('\n❌ ERROR:');
        if (error.response) {
            console.log('   Status:', error.response.status);
            console.log('   Datos:', error.response.data);
        } else if (error.request) {
            console.log('   No hay respuesta del servidor');
            console.log('   ¿El backend está corriendo en puerto 5000?');
        } else {
            console.log('   Error:', error.message);
        }
    }
    
    console.log('\n=== FIN DEL TEST ===');
}

test();