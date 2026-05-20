
/**
 * ============================================
 * SERVICIO DE ENVÍO DE EMAILS
 * ============================================

 */

const nodemailer = require('nodemailer');

/**
 * Configurar transporter de Nodemailer
 * Usa las credenciales de .env
 */
const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false, // true para 465, false para otros puertos
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  tls: {
    rejectUnauthorized: false // Aceptar certificados autofirmados
  }
});

/**
 * Verificar configuración del transporter
 */
const verificarConfiguracion = async () => {
  try {
    await transporter.verify();
    console.log('✅ Servidor de email listo para enviar mensajes');
    return true;
  } catch (error) {
    console.error('❌ Error en configuración de email:', error.message);
    return false;
  }
};

/**
 * Función para enviar email genérico
 * 
 * @param {string} destinatario - Email del destinatario
 * @param {string} asunto - Asunto del email
 * @param {string} contenidoHTML - Contenido en HTML
 * @param {string} contenidoTexto - Contenido en texto plano (fallback)
 * @returns {Promise} - Resultado del envío
 */
const enviarEmail = async (destinatario, asunto, contenidoHTML, contenidoTexto = '') => {
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: destinatario,
      subject: asunto,
      text: contenidoTexto || 'Por favor, habilita HTML para ver este mensaje',
      html: contenidoHTML
    });

    console.log('✅ Email enviado:', info.messageId);
    return {
      success: true,
      messageId: info.messageId,
      destinatario: destinatario
    };

  } catch (error) {
    console.error('❌ Error al enviar email:', error.message);
    return {
      success: false,
      error: error.message
    };
  }
};

/**
 * Plantilla HTML base para emails
 */
const plantillaBase = (titulo, contenido) => {
  return `
    
    
    
      
      
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #2563eb; color: white; padding: 20px; text-align: center; border-radius: 8px 8px 0 0; }
        .content { background: #f9fafb; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; padding: 12px 24px; background: #2563eb; color: white; text-decoration: none; border-radius: 6px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
        .alert { padding: 15px; border-radius: 6px; margin: 20px 0; }
        .alert-danger { background: #fee2e2; border-left: 4px solid #dc2626; color: #991b1b; }
        .alert-warning { background: #fef3c7; border-left: 4px solid #ca8a04; color: #92400e; }
        .alert-success { background: #dcfce7; border-left: 4px solid #16a34a; color: #166534; }
      
    
    
      
        
          🚁 ${titulo}
        
        
          ${contenido}
        
        
          AgriDrone Monitor - Sistema de Detección de Plagas
          Este es un mensaje automático, por favor no responder.
        
      
    
    
  `;
};

/**
 * Enviar alerta de plaga detectada
 */
const enviarAlertaPlaga = async (destinatario, datosAlerta) => {
  const { nombrePlaga, campo, severidad, fechaDeteccion, urlDashboard } = datosAlerta;

  const contenidoHTML = plantillaBase(
    'Alerta: Plaga Detectada',
    `
      
        ⚠️ Nueva Plaga Detectada
        Plaga: ${nombrePlaga}
        Campo: ${campo}
        Severidad: ${severidad}
        Fecha: ${new Date(fechaDeteccion).toLocaleString('es-ES')}
      
      Se ha detectado una nueva plaga en uno de tus campos monitoreados. Se requiere acción inmediata para prevenir daños mayores.
      Ver Detalles en el Dashboard
      Recomendaciones:
      
        Verificar la zona afectada físicamente
        Consultar con un agrónomo especializado
        Aplicar tratamiento según las recomendaciones del sistema
      
    `
  );

  return await enviarEmail(
    destinatario,
    `🚨 Alerta: ${nombrePlaga} detectada en ${campo}`,
    contenidoHTML
  );
};

/**
 * Enviar notificación de vuelo completado
 */
const enviarNotificacionVuelo = async (destinatario, datosVuelo) => {
  const { codigoVuelo, campo, dron, duracion, imagenes, urlResultados } = datosVuelo;

  const contenidoHTML = plantillaBase(
    'Vuelo Completado',
    `
      
        ✅ Vuelo Completado Exitosamente
        Código de Vuelo: ${codigoVuelo}
        Campo: ${campo}
        Dron: ${dron}
        Duración: ${duracion} minutos
        Imágenes Capturadas: ${imagenes}
      
      El análisis de las imágenes está en proceso. Recibirás otra notificación cuando esté completo.
      Ver Resultados
    `
  );

  return await enviarEmail(
    destinatario,
    `✅ Vuelo ${codigoVuelo} completado en ${campo}`,
    contenidoHTML
  );
};

/**
 * Enviar reporte semanal
 */
const enviarReporteSemanal = async (destinatario, datosReporte) => {
  const { campos, vuelos, alertas, detecciones, periodo } = datosReporte;

  const contenidoHTML = plantillaBase(
    'Reporte Semanal',
    `
      📊 Resumen de la Semana
      Periodo: ${periodo}
      
      
        Métricas Principales
        
          Campos Monitoreados: ${campos}
          Vuelos Realizados: ${vuelos}
          Alertas Generadas: ${alertas}
          Plagas Detectadas: ${detecciones}
        
      

      Para ver el reporte completo con gráficas y análisis detallados, ingresa al dashboard.
      Ver Dashboard Completo
    `
  );

  return await enviarEmail(
    destinatario,
    `📊 Reporte Semanal de AgriDrone Monitor`,
    contenidoHTML
  );
};

/**
 * Enviar email de bienvenida
 */
const enviarEmailBienvenida = async (destinatario, nombreUsuario) => {
  const contenidoHTML = plantillaBase(
    'Bienvenido a AgriDrone Monitor',
    `
      👋 ¡Hola ${nombreUsuario}!
      Gracias por registrarte en AgriDrone Monitor. Tu cuenta ha sido creada exitosamente.
      
      
        ¿Qué puedes hacer ahora?
        
          Configurar tus campos agrícolas
          Programar vuelos de monitoreo
          Recibir alertas tempranas de plagas
          Acceder a recomendaciones de tratamiento
        
      

      Ir al Dashboard
      
      Si tienes alguna pregunta, no dudes en contactarnos.
    `
  );

  return await enviarEmail(
    destinatario,
    '¡Bienvenido a AgriDrone Monitor!',
    contenidoHTML
  );
};

module.exports = {
  verificarConfiguracion,
  enviarEmail,
  enviarAlertaPlaga,
  enviarNotificacionVuelo,
  enviarReporteSemanal,
  enviarEmailBienvenida
};