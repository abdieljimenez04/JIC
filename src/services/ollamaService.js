/**
 * ============================================
 * SERVICIO DE OLLAMA - IA LOCAL
 * ============================================
 */

const axios = require('axios');
const fs = require('fs');

const OLLAMA_URL = 'http://localhost:11434';

const chat = async (mensaje, historial = [], imagenBase64 = null) => {
  try {
    console.log('📨 Chat recibido:', mensaje);
    
    // Construir prompt
    let prompt = `Eres un agrónomo experto en plagas agrícolas de Latinoamérica. 
Responde de forma clara, práctica y en español.

`;

    if (historial && historial.length > 0) {
      const ultimas = historial.slice(-3);
      for (const msg of ultimas) {
        prompt += `${msg.rol === 'usuario' ? 'Agricultor' : 'Asistente'}: ${msg.texto}\n`;
      }
      prompt += '\n';
    }
    
    prompt += `Agricultor: ${mensaje}\n\nAsistente:`;

    console.log('🤖 Enviando a Ollama...');
    
    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: 'mistral',
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        max_tokens: 800
      }
    });

    console.log('✅ Respuesta recibida de Ollama');
    
    let respuesta = response.data.response.trim();
    
    return {
      success: true,
      respuesta: respuesta,
      modelo: 'Ollama - Mistral',
      timestamp: new Date().toISOString()
    };

  } catch (error) {
    console.error('❌ Error en Ollama:', error.code, error.message);
    
    if (error.code === 'ECONNREFUSED') {
      return {
        success: false,
        error: 'Ollama no está corriendo',
        respuesta: '⚠️ El asistente no está disponible. Por favor, ejecuta "ollama serve" en tu terminal.'
      };
    }
    
    return {
      success: false,
      error: error.message,
      respuesta: '❌ Error de conexión con la IA. Por favor, intenta de nuevo.'
    };
  }
};

const consultarPlaga = async (pregunta, contexto = '') => {
  try {
    const prompt = contexto 
      ? `Contexto: ${contexto}\n\nPregunta: ${pregunta}\n\nRespuesta:`
      : `Pregunta sobre plagas: ${pregunta}\n\nRespuesta:`;

    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: 'mistral',
      prompt: prompt,
      stream: false,
      options: {
        temperature: 0.7,
        max_tokens: 800
      }
    });

    return {
      success: true,
      pregunta: pregunta,
      respuesta: response.data.response.trim(),
      modelo: 'Ollama - Mistral'
    };

  } catch (error) {
    return { success: false, error: error.message };
  }
};

const analizarImagenPlaga = async (imagePath) => {
  try {
    const imageBuffer = fs.readFileSync(imagePath);
    const imageBase64 = imageBuffer.toString('base64');

    const prompt = `Analiza esta imagen de cultivo y responde en español:
    1. ¿Qué ves en la imagen?
    2. ¿Hay signos de plagas o enfermedades?
    3. ¿Qué tratamiento recomiendas?`;

    const response = await axios.post(`${OLLAMA_URL}/api/generate`, {
      model: 'llava',
      prompt: prompt,
      images: [imageBase64],
      stream: false,
      options: {
        temperature: 0.7,
        max_tokens: 500
      }
    });

    return {
      success: true,
      analisis: response.data.response.trim(),
      modelo: 'Ollama - LLaVA'
    };

  } catch (error) {
    return { success: false, error: error.message };
  }
};

const verificarConexion = async () => {
  try {
    await axios.get(`${OLLAMA_URL}/api/tags`, { timeout: 3000 });
    console.log('✅ Ollama conectado');
    return true;
  } catch (error) {
    console.error('❌ Ollama no está corriendo');
    return false;
  }
};

module.exports = {
  consultarPlaga,
  chat,
  analizarImagenPlaga,
  generarRecomendacion: consultarPlaga,
  verificarConexion
};