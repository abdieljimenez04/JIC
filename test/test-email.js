require('dotenv').config();
const { enviarEmailBienvenida } = require('./src/services/emailService');

async function probarEmail() {
  console.log('📧 Probando envío de email...\n');
  
  const resultado = await enviarEmailBienvenida(
    'tu_email@gmail.com', // Cámbialo por tu email
    'Usuario de Prueba'
  );
  
  if (resultado.success) {
    console.log('✅ Email enviado correctamente!');
    console.log('📬 Revisa tu bandeja de entrada\n');
  } else {
    console.log('❌ Error:', resultado.error);
  }
}

probarEmail();