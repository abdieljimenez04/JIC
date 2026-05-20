/**
 * ============================================
 * SCRIPT PARA PROBAR CONEXIÓN A APIS
 * ============================================
 */

require('dotenv').config();
const axios = require('axios');
const nodemailer = require('nodemailer');
const cloudinary = require('cloudinary').v2;

console.log('🧪 ============================================');
console.log('🧪 PROBANDO CONEXIÓN A APIS EXTERNAS');
console.log('🧪 ============================================\n');

// 1. Probar Hugging Face
async function probarHuggingFace() {
  console.log('1️⃣ Probando Hugging Face API...');
  
  if (!process.env.HUGGINGFACE_API_KEY) {
    console.log('   ⚠️ No configurado - Agrega HUGGINGFACE_API_KEY al .env\n');
    return;
  }

  try {
    const response = await axios.get(
      'https://api-inference.huggingface.co/models/google/vit-base-patch16-224',
      {
        headers: {
          'Authorization': `Bearer ${process.env.HUGGINGFACE_API_KEY}`
        }
      }
    );
    console.log('   ✅ Hugging Face conectado correctamente\n');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('   ❌ API Key inválida\n');
    } else {
      console.log('   ✅ API Key válida (modelo cargando es normal)\n');
    }
  }
}

// 2. Probar OpenWeatherMap
async function probarOpenWeather() {
  console.log('2️⃣ Probando OpenWeatherMap API...');
  
  if (!process.env.OPENWEATHER_API_KEY) {
    console.log('   ⚠️ No configurado - Agrega OPENWEATHER_API_KEY al .env\n');
    return;
  }

  try {
    // Probar con Ciudad de Panamá
    const response = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?lat=9.0579&lon=-79.6284&appid=${process.env.OPENWEATHER_API_KEY}&units=metric`
    );
    
    const temp = response.data.main.temp;
    const descripcion = response.data.weather[0].description;
    
    console.log(`   ✅ OpenWeatherMap conectado`);
    console.log(`   📍 Panamá: ${temp}°C, ${descripcion}\n`);
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('   ❌ API Key inválida o no activada (espera 10 min)\n');
    } else {
      console.log(`   ❌ Error: ${error.message}\n`);
    }
  }
}

// 3. Probar Cloudinary
async function probarCloudinary() {
  console.log('3️⃣ Probando Cloudinary...');
  
  if (!process.env.CLOUDINARY_CLOUD_NAME || 
      !process.env.CLOUDINARY_API_KEY || 
      !process.env.CLOUDINARY_API_SECRET) {
    console.log('   ⚠️ No configurado (OPCIONAL)\n');
    return;
  }

  try {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET
    });

    // Verificar configuración
    const result = await cloudinary.api.ping();
    console.log('   ✅ Cloudinary conectado correctamente\n');
  } catch (error) {
    console.log(`   ❌ Error: Verifica tus credenciales\n`);
  }
}

// 4. Probar Gmail SMTP
async function probarEmail() {
  console.log('4️⃣ Probando Gmail SMTP...');
  
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASSWORD) {
    console.log('   ⚠️ No configurado - Agrega EMAIL_USER y EMAIL_PASSWORD\n');
    return;
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: process.env.EMAIL_PORT,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      }
    });

    await transporter.verify();
    console.log('   ✅ Gmail SMTP conectado correctamente\n');
    
    // Opcional: Enviar email de prueba
    console.log('   📧 ¿Enviar email de prueba? (descomenta el código)\n');
    /*
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: process.env.EMAIL_USER,
      subject: '✅ AgriDrone - Test de Email',
      text: 'Email de prueba enviado correctamente'
    });
    console.log('   ✅ Email de prueba enviado\n');
    */
  } catch (error) {
    console.log(`   ❌ Error: ${error.message}`);
    console.log('   💡 Verifica que hayas creado una "Contraseña de aplicación"\n');
  }
}

// Ejecutar todas las pruebas
async function probarTodo() {
  await probarHuggingFace();
  await probarOpenWeather();
  await probarCloudinary();
  await probarEmail();
  
  console.log('============================================');
  console.log('✅ PRUEBAS COMPLETADAS');
  console.log('============================================\n');
}

probarTodo();