
/**
 * ============================================
 * SEEDER: BASE DE DATOS DE PLAGAS
 * ============================================

 */

const { PlagaBase, SintomaPlaga } = require('../models');

const seedPlagas = async () => {
  try {
    console.log('🐛 Creando base de datos de plagas...');

    const plagas = [
      {
        nombre_comun: 'Gusano Cogollero',
        nombre_cientifico: 'Spodoptera frugiperda',
        tipo_plaga: 'Insecto',
        cultivos_afectados: 'Maíz, Sorgo, Arroz, Algodón',
        temporada_comun: 'Primavera-Verano',
        severidad_potencial: 'Alta',
        descripcion: 'Larva de mariposa que se alimenta de hojas y tallos, causando daños severos en cultivos',
        ciclo_vida: 'Huevo (2-3 días) → Larva (14-30 días) → Pupa (8-9 días) → Adulto (10-13 días)',
        condiciones_favorables: 'Temperaturas de 25-30°C, humedad relativa alta',
        rango_temperatura: '20-35°C',
        rango_humedad: '60-80%',
        datos_espectrales: 'NDVI < 0.6, Banda roja aumentada +8%',
        tratamiento_quimico: 'Clorantraniliprole, Spinosad, Emamectina benzoato',
        tratamiento_biologico: 'Bacillus thuringiensis, Trichogramma pretiosum (parasitoide)',
        tratamiento_cultural: 'Rotación de cultivos, destrucción de residuos, plantas trampa',
        productos_recomendados: 'Belt (Flubendiamida), Ampligo (Lambda-cyhalothrin + Chlorantraniliprole)',
        plagas_asociadas: 'Áfidos, Chinche salivosa',
        impacto_economico: 'Pérdidas de hasta 60% en rendimiento si no se controla',
        costo_control_ha: 80.00,
        perdida_potencial_ha: 800.00,
        tiempo_actuacion_horas: 48,
        sintomas: [
          { descripcion: 'Hojas con agujeros irregulares', tipo_sintoma: 'Visual', severidad: 'Moderado' },
          { descripcion: 'Excremento granulado negro en hojas', tipo_sintoma: 'Visual', severidad: 'Leve' },
          { descripcion: 'Daño en el cogollo (centro de la planta)', tipo_sintoma: 'Físico', severidad: 'Severo' },
          { descripcion: 'Presencia de larvas verdes o marrones', tipo_sintoma: 'Visual', severidad: 'Severo' }
        ]
      },
      {
        nombre_comun: 'Roya Asiática',
        nombre_cientifico: 'Phakopsora pachyrhizi',
        tipo_plaga: 'Hongo',
        cultivos_afectados: 'Soja',
        temporada_comun: 'Verano-Otoño',
        severidad_potencial: 'Crítica',
        descripcion: 'Hongo que causa lesiones en hojas, defoliación prematura y reducción significativa del rendimiento',
        ciclo_vida: 'Espora → Germinación (6-8 horas) → Infección (7-10 días) → Esporulación (10-14 días)',
        condiciones_favorables: 'Alta humedad (>80%), temperaturas entre 20-28°C, hojas mojadas',
        rango_temperatura: '18-28°C',
        rango_humedad: '75-95%',
        datos_espectrales: 'NDVI: 0.45, Banda verde reducida, IR cercano: -15%',
        tratamiento_quimico: 'Fungicidas sistémicos: Tebuconazol, Azoxistrobina, Trifloxistrobina',
        tratamiento_biologico: 'Aplicación de antagonistas como Trichoderma sp.',
        tratamiento_cultural: 'Rotación de cultivos, eliminación de residuos, variedades resistentes',
        productos_recomendados: 'Priori Xtra (Azoxistrobina + Ciproconazol), Fox (Trifloxistrobina + Prothioconazole)',
        plagas_asociadas: 'Mosca blanca, Trips',
        impacto_economico: 'Puede causar pérdidas de hasta 80% en rendimiento',
        costo_control_ha: 150.00,
        perdida_potencial_ha: 2500.00,
        tiempo_actuacion_horas: 24,
        sintomas: [
          { descripcion: 'Pequeñas manchas amarillas en hojas', tipo_sintoma: 'Visual', severidad: 'Leve' },
          { descripcion: 'Lesiones con centro marrón y halo amarillo', tipo_sintoma: 'Visual', severidad: 'Moderado' },
          { descripcion: 'Pústulas con esporas en el envés de las hojas', tipo_sintoma: 'Visual', severidad: 'Severo' },
          { descripcion: 'Defoliación prematura', tipo_sintoma: 'Físico', severidad: 'Severo' }
        ]
      },
      {
        nombre_comun: 'Trips',
        nombre_cientifico: 'Frankliniella occidentalis',
        tipo_plaga: 'Insecto',
        cultivos_afectados: 'Hortalizas, Frutales, Ornamentales',
        temporada_comun: 'Todo el año',
        severidad_potencial: 'Media',
        descripcion: 'Pequeños insectos que se alimentan de células vegetales, causando decoloración y deformación',
        ciclo_vida: 'Huevo (3-5 días) → Ninfa (3-5 días) → Pupa (1-2 días) → Adulto (30-45 días)',
        condiciones_favorables: 'Temperaturas cálidas 25-30°C, ambientes secos',
        rango_temperatura: '20-30°C',
        rango_humedad: '40-70%',
        datos_espectrales: 'Reflexión reducida en banda verde',
        tratamiento_quimico: 'Spinosad, Imidacloprid, Acetamiprid',
        tratamiento_biologico: 'Orius insidiosus (depredador), Amblyseius swirskii (ácaro depredador)',
        tratamiento_cultural: 'Trampas cromáticas azules, control de malezas hospederas',
        productos_recomendados: 'Tracer (Spinosad), Movento (Spirotetramat)',
        plagas_asociadas: 'Mosca blanca, Ácaros',
        impacto_economico: 'Reducción de calidad comercial y transmisión de virus',
        costo_control_ha: 60.00,
        perdida_potencial_ha: 400.00,
        tiempo_actuacion_horas: 72,
        sintomas: [
          { descripcion: 'Manchas plateadas en hojas', tipo_sintoma: 'Visual', severidad: 'Leve' },
          { descripcion: 'Deformación de hojas jóvenes', tipo_sintoma: 'Físico', severidad: 'Moderado' },
          { descripcion: 'Cicatrices en frutos', tipo_sintoma: 'Físico', severidad: 'Moderado' }
        ]
      },
      {
        nombre_comun: 'Tizón Tardío',
        nombre_cientifico: 'Phytophthora infestans',
        tipo_plaga: 'Hongo',
        cultivos_afectados: 'Papa, Tomate',
        temporada_comun: 'Invierno-Primavera',
        severidad_potencial: 'Crítica',
        descripcion: 'Hongo devastador que causa lesiones necróticas en hojas, tallos y tubérculos',
        ciclo_vida: 'Espora → Germinación (2-4 horas) → Infección (3-5 días) → Esporulación (5-7 días)',
        condiciones_favorables: 'Humedad alta, temperaturas frescas (10-25°C), hojas mojadas',
        rango_temperatura: '10-25°C',
        rango_humedad: '85-100%',
        datos_espectrales: 'NDVI reducido significativamente en áreas afectadas',
        tratamiento_quimico: 'Fungicidas preventivos: Mancozeb, Clorotalonil. Curativos: Metalaxyl, Cymoxanil',
        tratamiento_biologico: 'Bacillus subtilis, extractos de plantas',
        tratamiento_cultural: 'Variedades resistentes, eliminación de plantas voluntarias, rotación',
        productos_recomendados: 'Revus (Mandipropamid), Infinito (Fluopicolide + Propamocarb)',
        plagas_asociadas: 'Áfidos vectores de virus',
        impacto_economico: 'Puede destruir cultivos completos en días',
        costo_control_ha: 200.00,
        perdida_potencial_ha: 5000.00,
        tiempo_actuacion_horas: 12,
        sintomas: [
          { descripcion: 'Manchas necróticas irregulares en hojas', tipo_sintoma: 'Visual', severidad: 'Severo' },
          { descripcion: 'Moho blanco en el envés de lesiones', tipo_sintoma: 'Visual', severidad: 'Severo' },
          { descripcion: 'Pudrición de tubérculos', tipo_sintoma: 'Físico', severidad: 'Severo' }
        ]
      }
    ];

    for (const plagaData of plagas) {
      const { sintomas, ...plagaInfo } = plagaData;
      
      const [plaga, created] = await PlagaBase.findOrCreate({
        where: { nombre_comun: plagaInfo.nombre_comun },
        defaults: plagaInfo
      });

      if (created && sintomas) {
        for (let i = 0; i < sintomas.length; i++) {
          await SintomaPlaga.create({
            plaga_id: plaga.id,
            descripcion: sintomas[i].descripcion,
            tipo_sintoma: sintomas[i].tipo_sintoma,
            severidad: sintomas[i].severidad,
            orden: i
          });
        }
      }
    }

    console.log('✅ Base de datos de plagas creada exitosamente\n');

  } catch (error) {
    console.error('❌ Error al crear plagas:', error.message);
    throw error;
  }
};

module.exports = seedPlagas;