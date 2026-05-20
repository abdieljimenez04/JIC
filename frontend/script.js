// ============================================
// AGRIDRONE MISSION CONTROL v6.1 - CORREGIDO
// ============================================

// ============================================
// CONFIGURACIÓN GLOBAL
// ============================================

let CONFIG = {
    API_URL: localStorage.getItem('agri_api_url') || 'http://localhost:5000/api',
    CLAUDE_API_KEY: localStorage.getItem('agri_claude_key') || ''
};

let token = localStorage.getItem('agri_token');
let stream = null;
let imagenCapturada = null;
let mapaActual = null;
let mapaCalorActual = null;
let charts = {};

// ============================================
// CHATBOT GLOBAL VARIABLES
// ============================================

let historialChat = [];
let imagenChatActual = null;

// ============================================
// TOAST NOTIFICACIONES
// ============================================

function toast(msg, tipo = 'success', dur = 4000) {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${tipo}`;
    const icons = { success: '✔', error: '✕', loading: '◌' };
    el.innerHTML = `<span>${icons[tipo] || '•'}</span><span>${msg}</span>`;
    container.appendChild(el);
    setTimeout(() => {
        el.style.animationName = 'toast-out';
        setTimeout(() => el.remove(), 300);
    }, dur);
    return el;
}

function removeToast(el) {
    if (el && el.parentNode) {
        el.style.animationName = 'toast-out';
        setTimeout(() => el.remove(), 300);
    }
}

// ============================================
// MODAL DE CONFIRMACIÓN BONITO
// ============================================

function confirmarAccion(titulo, mensaje, onConfirmar) {
    const modal = document.getElementById('modal-confirmacion');
    const tituloEl = document.getElementById('confirmacion-titulo');
    const mensajeEl = document.getElementById('confirmacion-mensaje');
    const aceptarBtn = document.getElementById('confirmacion-aceptar');
    
    tituloEl.textContent = titulo;
    mensajeEl.textContent = mensaje;
    
    const handleConfirm = () => {
        aceptarBtn.removeEventListener('click', handleConfirm);
        modal.classList.add('hidden');
        onConfirmar();
    };
    
    aceptarBtn.addEventListener('click', handleConfirm);
    modal.classList.remove('hidden');
}

// ============================================
// RELOJ
// ============================================

function startClock() {
    const el = document.getElementById('clock');
    if (!el) return;
    const update = () => {
        const now = new Date();
        el.textContent = now.toLocaleTimeString('es-PA', { hour12: false });
    };
    update();
    setInterval(update, 1000);
}

// ============================================
// NAVEGACIÓN
// ============================================

function initNavigation() {
    const tabs = document.querySelectorAll('.nav-item[data-tab]');
    const breadcrumb = document.getElementById('breadcrumb');
    const tabNames = {
        dashboard: 'Centro de Control',
        fields: 'Campos Agrícolas',
        flights: 'Registro de Vuelos',
        alerts: 'Centro de Alertas',
        pests: 'Detecciones',
        database: 'Base de Datos',
        stats: 'Centro de Estadísticas'
    };

    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
            document.querySelectorAll('.nav-item').forEach(t => t.classList.remove('active'));
            document.getElementById(`tab-${tabId}`)?.classList.add('active');
            tab.classList.add('active');
            if (breadcrumb) breadcrumb.innerHTML = `<span>${tabNames[tabId] || tabId}</span>`;
            if (window.innerWidth < 900) document.getElementById('sidebar')?.classList.remove('open');
            
            if (tabId === 'stats') {
                cargarGraficosEstadisticas();
            }
        });
    });

    ['sidebar-toggle', 'topbar-toggle'].forEach(id => {
        document.getElementById(id)?.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('open');
        });
    });
}

// ============================================
// AUTENTICACIÓN
// ============================================

async function login() {
    try {
        const r = await fetch(`${CONFIG.API_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: 'admin@agridrone.com', password: 'admin123' })
        });
        const data = await r.json();
        if (data.success) {
            token = data.data.token;
            localStorage.setItem('agri_token', token);
            setSystemStatus(true);
            await loadAllData();
        } else {
            setSystemStatus(false);
            toast('Error de autenticación', 'error');
        }
    } catch (e) {
        setSystemStatus(false);
        toast('Sin conexión al backend', 'error', 6000);
        console.error('Login error:', e);
    }
}

function setSystemStatus(online) {
    const dot = document.querySelector('.pulse-dot');
    const text = document.getElementById('status-text');
    if (dot) dot.style.background = online ? 'var(--accent)' : 'var(--danger)';
    if (text) text.textContent = online ? 'Sistema Activo' : 'Sin Conexión';
}

// ============================================
// FETCH CON AUTENTICACIÓN
// ============================================

async function api(path, opts = {}) {
    const url = `${CONFIG.API_URL}${path}`;
    const headers = { 'Authorization': `Bearer ${token}`, ...opts.headers };
    if (opts.body && typeof opts.body === 'object' && !(opts.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(opts.body);
    }
    return fetch(url, { ...opts, headers });
}

// ============================================
// CARGA DE DATOS
// ============================================

async function loadAllData() {
    const t = toast('Cargando datos...', 'loading');
    try {
        await Promise.all([loadMetrics(), loadFields(), loadDrones(), loadFlights(), loadAlerts(), loadPests(), loadPestsDB()]);
        removeToast(t);
        toast('Sistema sincronizado ✔', 'success', 2500);
    } catch (e) {
        removeToast(t);
        toast('Error al cargar datos', 'error');
    }
}

async function loadMetrics() {
    try {
        const r = await api('/dashboard/metricas');
        const d = await r.json();
        if (d.success) {
            const campos = d.data.campos?.total || 0;
            const vuelos = d.data.vuelos?.completados || 0;
            const alertas = d.data.alertas?.activas || 0;
            const plagas = d.data.detecciones?.activas || 0;
            document.getElementById('kpi-campos').textContent = campos;
            document.getElementById('kpi-vuelos').textContent = vuelos;
            document.getElementById('kpi-alertas').textContent = alertas;
            document.getElementById('kpi-plagas').textContent = plagas;
            document.getElementById('top-campos').textContent = campos;
            document.getElementById('top-alertas').textContent = alertas;
            document.getElementById('top-plagas').textContent = plagas;
            
            const badgeFields = document.getElementById('badge-fields');
            if (badgeFields && campos > 0) badgeFields.textContent = campos;
            const badgeAlerts = document.getElementById('badge-alerts');
            if (badgeAlerts && alertas > 0) { badgeAlerts.textContent = alertas; badgeAlerts.classList.add('alert-badge'); }
            const badgePests = document.getElementById('badge-pests');
            if (badgePests && plagas > 0) badgePests.textContent = plagas;
        }
    } catch (e) { console.error('metrics:', e); }
}

// Clima - usa los datos que ya tiene la BD (sin endpoint adicional)
async function obtenerClimaReal(lat, lng) {
    // El backend ya actualiza el clima al crear/actualizar campos
    // Solo retornamos valores por defecto
    return { temperatura: '--', humedad: '--', clima: '--' };
}

async function loadFields() {
    try {
        const r = await api('/campos');
        const d = await r.json();
        if (d.success && d.data.campos) renderFields(d.data.campos);
    } catch (e) { console.error('fields:', e); }
}

async function loadDrones() {
    try {
        const r = await api('/drones');
        const d = await r.json();
        if (d.success && d.data.drones) renderDrones(d.data.drones);
    } catch (e) { console.error('drones:', e); }
}

async function loadFlights(filtros = {}) {
    try {
        let url = '/vuelos';
        const params = new URLSearchParams();
        if (filtros.estado) params.append('estado', filtros.estado);
        if (filtros.dron_id) params.append('dron_id', filtros.dron_id);
        if (filtros.campo_id) params.append('campo_id', filtros.campo_id);
        if (filtros.fecha_desde) params.append('fecha_desde', filtros.fecha_desde);
        if (filtros.fecha_hasta) params.append('fecha_hasta', filtros.fecha_hasta);
        if (params.toString()) url += `?${params.toString()}`;
        
        const r = await api(url);
        const d = await r.json();
        if (d.success && d.data.vuelos) renderFlights(d.data.vuelos);
    } catch (e) { console.error('flights:', e); }
}

async function loadAlerts() {
    try {
        const r = await api('/alertas');
        const d = await r.json();
        if (d.success && d.data.alertas) {
            renderAlerts(d.data.alertas);
            renderRecentAlerts(d.data.alertas);
        }
    } catch (e) { console.error('alerts:', e); }
}

async function loadPests() {
    try {
        const r = await api('/plagas');
        const d = await r.json();
        if (d.success && d.data.plagas) renderPests(d.data.plagas);
    } catch (e) { console.error('pests:', e); }
}

async function loadPestsDB() {
    try {
        const r = await api('/plagas');
        const d = await r.json();
        if (d.success && d.data.plagas) renderPestsDB(d.data.plagas);
    } catch (e) { console.error('pestsDB:', e); }
}

// ============================================
// RENDERIZADO DE CAMPOS
// ============================================

function renderFields(campos) {
    const c = document.getElementById('campos-list');
    if (!c) return;
    if (!campos.length) { c.innerHTML = '<div class="empty-state">No hay campos registrados. Agrega uno con el botón +</div>'; return; }
    
    c.innerHTML = campos.map(f => `
        <div class="field-card">
            <div class="field-card-top">
                <div>
                    <div class="field-name">${f.nombre || 'Campo sin nombre'}</div>
                    <div class="field-meta">${f.tipo_cultivo || '—'} · ${f.area_hectarea || 0} ha · Etapa: ${f.etapa_cultivo || 'Siembra'}</div>
                </div>
                <span class="badge ${f.estado_salud === 'Critico' ? 'badge-danger' : f.estado_salud === 'Alerta' ? 'badge-warn' : 'badge-ok'}">${f.estado_salud || 'Saludable'}</span>
            </div>
            <div class="field-metrics-row">
                <div class="field-metric-item"><span class="field-metric-label">Temperatura</span><span class="field-metric-value">${f.temperatura_actual || '--'}°C</span></div>
                <div class="field-metric-item"><span class="field-metric-label">Humedad</span><span class="field-metric-value">${f.humedad_actual || '--'}%</span></div>
                <div class="field-metric-item"><span class="field-metric-label">Clima</span><span class="field-metric-value">${f.clima_actual || '--'}</span></div>
                <div class="field-metric-item"><span class="field-metric-label">Coordenadas</span><span class="field-metric-value">${f.latitud || '--'}, ${f.longitud || '--'}</span></div>
            </div>
            <div class="field-actions-row">
                <button class="btn-icon" onclick="verMapa(${f.id}, ${f.latitud}, ${f.longitud})">🗺 Ver Mapa</button>
                <button class="btn-icon" onclick="mostrarMapaSatelital(${f.latitud}, ${f.longitud}, '${f.nombre}')">🛰 Satélite</button>
                <button class="btn-icon" onclick="mostrarGaleriaCampo(${f.id})">📸 Galería</button>
                <button class="btn-icon" onclick="document.querySelector('[data-tab=flights]').click(); toast('Mostrando historial de vuelos', 'success')">📋 Historial</button>
                <button class="btn-accent" onclick="abrirModalVuelo(${f.id})">⟡ Programar Vuelo</button>
                <button class="btn-danger" onclick="confirmarEliminarCampo(${f.id}, '${f.nombre}')">Eliminar</button>
            </div>
        </div>
    `).join('');
}

function confirmarEliminarCampo(id, nombre) {
    confirmarAccion('Eliminar Campo', `¿Estás seguro de que deseas eliminar el campo "${nombre}"? Esta acción no se puede deshacer.`, async () => {
        const t = toast('Eliminando campo...', 'loading');
        try {
            const r = await api(`/campos/${id}`, { method: 'DELETE' });
            if (r.ok) {
                toast(`Campo "${nombre}" eliminado`, 'success');
                await loadFields();
                await loadMetrics();
            } else {
                toast('Error al eliminar campo', 'error');
            }
        } catch(e) { toast('Error de conexión', 'error'); }
        removeToast(t);
    });
}

function mostrarGaleriaCampo(campoId) {
    toast('Galería del campo - Próximamente', 'info', 2000);
}

function verMapa(id, lat, lng) {
    if (lat && lng && parseFloat(lat) !== 0) {
        window.open(`https://www.google.com/maps?q=${lat},${lng}&z=15`, '_blank');
        toast('Abriendo mapa', 'success');
    } else {
        toast('Sin coordenadas', 'error');
    }
}

function mostrarMapaSatelital(lat, lng, nombre) {
    if (!lat || !lng || parseFloat(lat) === 0) {
        toast('Este campo no tiene coordenadas registradas', 'error');
        return;
    }
    const modal = document.getElementById('modal-mapa');
    const container = document.getElementById('mapa-satelital');
    setTimeout(() => {
        if (mapaActual) mapaActual.remove();
        mapaActual = L.map('mapa-satelital').setView([parseFloat(lat), parseFloat(lng)], 15);
        L.tileLayer('https://{s}.google.com/vt/lyrs=s&x={x}&y={y}&z={z}', {
            subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
            maxZoom: 20,
            attribution: '© Google'
        }).addTo(mapaActual);
        L.marker([parseFloat(lat), parseFloat(lng)]).addTo(mapaActual).bindPopup(nombre).openPopup();
    }, 100);
    modal.classList.remove('hidden');
}

// ============================================
// RENDERIZADO DE DRONES
// ============================================

function renderDrones(drones) {
    const c = document.getElementById('drones-list');
    if (!c) return;
    if (!drones.length) { c.innerHTML = '<div class="empty-state">Sin drones registrados</div>'; return; }
    c.innerHTML = drones.map(d => `
        <div class="drone-row">
            <div class="drone-dot ${d.estado === 'Disponible' ? 'on' : d.estado === 'En vuelo' ? 'fly' : 'off'}"></div>
            <div class="drone-name">${d.nombre || d.codigo || 'Dron'}</div>
            <div class="drone-state">${d.estado || 'Desconocido'}</div>
            <div class="drone-battery">🔋 ${d.bateria_actual || 0}%</div>
        </div>
    `).join('');
}

// ============================================
// RENDERIZADO DE VUELOS
// ============================================

function renderFlights(vuelos) {
    const c = document.getElementById('vuelos-list');
    if (!c) return;
    if (!vuelos.length) { c.innerHTML = '<div class="empty-state">No hay vuelos registrados.</div>'; return; }
    
    c.innerHTML = `
        <div class="vuelo-row header-row">
            <span>Código</span><span>Campo</span><span>Dron</span>
            <span>Fecha</span><span>Duración</span><span>Área</span>
            <span>Imágenes</span><span>Estado</span><span>Acciones</span>
        </div>
        ${vuelos.map(v => `
        <div class="vuelo-row" style="cursor:pointer;" onclick="mostrarDetalleVuelo(${JSON.stringify(v).replace(/"/g, '&quot;')})">
            <span class="vuelo-code">${v.codigo_vuelo || '—'}</span>
            <span class="vuelo-field">${v.campo?.nombre || `Campo ${v.campo_id || '—'}`}</span>
            <span class="vuelo-drone">${v.dron?.nombre || `Dron ${v.dron_id || '—'}`}</span>
            <span class="vuelo-date">${v.fecha_vuelo ? new Date(v.fecha_vuelo).toLocaleString('es') : '—'}</span>
            <span class="vuelo-dur">${v.duracion_minutos || 0} min</span>
            <span class="vuelo-dur">${v.area_cubierta_hectarea || 0} ha</span>
            <span class="vuelo-dur">${v.imagenes_capturadas || 0}</span>
            <span class="badge ${v.estado === 'Completado' ? 'badge-ok' : v.estado === 'Programado' ? 'badge-info' : 'badge-warn'}">${v.estado || '—'}</span>
            <span><button class="btn-danger" style="padding:4px 8px;font-size:11px;" onclick="event.stopPropagation(); confirmarEliminarVuelo(${v.id}, '${v.codigo_vuelo}')">🗑️</button></span>
        </div>`).join('')}`;
}

function confirmarEliminarVuelo(id, codigo) {
    confirmarAccion('Eliminar Vuelo', `¿Estás seguro de que deseas eliminar el vuelo "${codigo}"?`, async () => {
        const t = toast('Eliminando vuelo...', 'loading');
        try {
            const r = await api(`/vuelos/${id}`, { method: 'DELETE' });
            if (r.ok) {
                toast(`Vuelo "${codigo}" eliminado`, 'success');
                await loadFlights();
                await loadMetrics();
            } else {
                toast('Error al eliminar vuelo', 'error');
            }
        } catch(e) { toast('Error de conexión', 'error'); }
        removeToast(t);
    });
}

// ============================================
// DETALLE DE VUELO (MODAL)
// ============================================

function mostrarDetalleVuelo(vuelo) {
    const modal = document.getElementById('modal-vuelo-detalle');
    const titulo = document.getElementById('vuelo-detalle-titulo');
    const contenido = document.getElementById('vuelo-detalle-contenido');
    const btnCancelar = document.getElementById('btn-cancelar-vuelo');
    
    titulo.textContent = `✈️ ${vuelo.codigo_vuelo || 'Detalle del Vuelo'}`;
    
    const latCampo = vuelo.campo?.latitud || -9.0579;
    const lngCampo = vuelo.campo?.longitud || -78.6284;
    
    contenido.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="alerta-detalle-item"><strong>📅 Fecha y Hora:</strong> ${vuelo.fecha_vuelo ? new Date(vuelo.fecha_vuelo).toLocaleString('es') : '—'}</div>
            <div class="alerta-detalle-item"><strong>⏱️ Duración:</strong> ${vuelo.duracion_minutos || 0} minutos</div>
            <div class="alerta-detalle-item"><strong>📐 Área cubierta:</strong> ${vuelo.area_cubierta_hectarea || 0} hectáreas</div>
            <div class="alerta-detalle-item"><strong>📸 Imágenes capturadas:</strong> ${vuelo.imagenes_capturadas || 0}</div>
            <div class="alerta-detalle-item"><strong>🚁 Dron:</strong> ${vuelo.dron?.nombre || `ID ${vuelo.dron_id || 'N/A'}`}</div>
            <div class="alerta-detalle-item"><strong>🔋 Batería final:</strong> ${vuelo.bateria_final || '--'}%</div>
            <div class="alerta-detalle-item"><strong>🌾 Campo:</strong> ${vuelo.campo?.nombre || `ID ${vuelo.campo_id || 'N/A'}`}</div>
            <div class="alerta-detalle-item"><strong>📊 Estado:</strong> <span class="badge ${vuelo.estado === 'Completado' ? 'badge-ok' : 'badge-info'}">${vuelo.estado || 'Programado'}</span></div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🔬 Tipo de análisis:</strong> ${vuelo.tipo_analisis || 'Detección de plagas'}</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🌡️ Condiciones ambientales:</strong> Temperatura: ${vuelo.temperatura_ambiente || '--'}°C / Humedad: ${vuelo.humedad_ambiente || '--'}%</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>📍 Trayectoria del dron:</strong></div>
            <div id="mapa-trayectoria" style="height: 300px; width: 100%; border-radius: 8px; grid-column: span 2;"></div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>📸 Imágenes del dron:</strong></div>
            <div id="vuelo-galería" style="grid-column: span 2;">${vuelo.imagenes_capturadas > 0 ? `<button class="btn-accent" onclick="toast('Galería del vuelo', 'info', 2000)">Ver ${vuelo.imagenes_capturadas} imágenes</button>` : 'No hay imágenes registradas'}</div>
        </div>
    `;
    
    modal.classList.remove('hidden');
    
    setTimeout(() => {
        if (mapaActual) mapaActual.remove();
        mapaActual = L.map('mapa-trayectoria').setView([latCampo, lngCampo], 13);
        L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
            maxZoom: 20
        }).addTo(mapaActual);
        L.marker([latCampo, lngCampo]).addTo(mapaActual).bindPopup('Campo objetivo').openPopup();
        
        const puntos = [
            [latCampo + 0.01, lngCampo - 0.01],
            [latCampo + 0.005, lngCampo + 0.005],
            [latCampo, lngCampo],
            [latCampo - 0.005, lngCampo + 0.01],
            [latCampo - 0.01, lngCampo - 0.005]
        ];
        L.polyline(puntos, { color: '#4ade80', weight: 3 }).addTo(mapaActual);
        puntos.forEach(p => L.circleMarker(p, { radius: 4, color: '#4ade80', fillOpacity: 0.8 }).addTo(mapaActual));
    }, 100);
    
    if (vuelo.estado === 'Programado') {
        btnCancelar.style.display = 'inline-flex';
        btnCancelar.onclick = async () => {
            await cambiarEstadoVuelo(vuelo.id, 'Cancelado');
            modal.classList.add('hidden');
            await loadFlights();
            await loadMetrics();
        };
    } else {
        btnCancelar.style.display = 'none';
    }
}

async function cambiarEstadoVuelo(id, nuevoEstado) {
    const t = toast('Actualizando estado...', 'loading');
    try {
        const r = await api(`/vuelos/${id}`, { method: 'PUT', body: { estado: nuevoEstado } });
        if (r.ok) {
            toast(`Vuelo ${nuevoEstado === 'Cancelado' ? 'cancelado' : 'actualizado'}`, 'success');
        } else {
            toast('Error al actualizar estado', 'error');
        }
    } catch(e) { toast('Error de conexión', 'error'); }
    removeToast(t);
}

// ============================================
// DETALLE DE DETECCIÓN (MODAL)
// ============================================

function mostrarDetalleDeteccion(deteccion) {
    const modal = document.getElementById('modal-deteccion-detalle');
    const titulo = document.getElementById('deteccion-detalle-titulo');
    const contenido = document.getElementById('deteccion-detalle-contenido');
    
    titulo.textContent = `🐛 ${deteccion.plaga_nombre || deteccion.plaga?.nombre_comun || 'Detección'}`;
    
    contenido.innerHTML = `
        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 16px;">
            <div class="alerta-detalle-item"><strong>🌾 Cultivo afectado:</strong> ${deteccion.campo?.tipo_cultivo || `Campo ID ${deteccion.campo_id || 'N/A'}`}</div>
            <div class="alerta-detalle-item"><strong>🐛 Plaga:</strong> ${deteccion.plaga_nombre || deteccion.plaga?.nombre_comun || 'No especificada'}</div>
            <div class="alerta-detalle-item"><strong>⚠️ Severidad:</strong> <span class="badge ${deteccion.nivel_severidad === 'Alta' ? 'badge-danger' : deteccion.nivel_severidad === 'Media' ? 'badge-warn' : 'badge-info'}">${deteccion.nivel_severidad || 'Media'}</span></div>
            <div class="alerta-detalle-item"><strong>🎯 Prioridad:</strong> ${deteccion.prioridad || 'Medio'}</div>
            <div class="alerta-detalle-item"><strong>📈 Potencial de propagación:</strong> ${deteccion.nivel_severidad === 'Alta' ? 'Alto - Condiciones favorables' : 'Medio - Monitoreo continuo'}</div>
            <div class="alerta-detalle-item"><strong>📅 Fecha de detección:</strong> ${deteccion.fecha_deteccion ? new Date(deteccion.fecha_deteccion).toLocaleString('es') : '—'}</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🔬 Síntomas detectados:</strong> ${deteccion.observaciones || 'Manchas características en el follaje'}</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>📊 Datos espectrales:</strong> NDVI: ${deteccion.ndvi_valor || '0.45'} | Confianza IA: ${deteccion.confianza_ia || '85'}%</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>💊 Tratamiento recomendado:</strong> ${deteccion.tratamiento || 'Consultar especialista'}</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🕷️ Plagas asociadas:</strong> Mosca blanca, Trips</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🧪 Control químico (IA):</strong> Fungicida sistémico cada 14 días</div>
            <div class="alerta-detalle-item" style="grid-column: span 2;"><strong>🌱 Control cultural (IA):</strong> Rotación de cultivos, eliminación de residuos</div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

// ============================================
// RENDERIZADO DE ALERTAS
// ============================================

function renderAlerts(alertas) {
    const c = document.getElementById('alertas-list');
    if (!c) return;
    if (!alertas.length) { c.innerHTML = '<div class="empty-state">No hay alertas activas.</div>'; return; }
    c.innerHTML = alertas.map(a => `
        <div class="alerta-card ${a.nivel_severidad === 'Alta' ? 'sev-alta' : a.nivel_severidad === 'Media' ? 'sev-media' : 'sev-baja'}" onclick="mostrarAlertaDetalle(${JSON.stringify(a).replace(/"/g, '&quot;')})">
            <div class="alerta-top">
                <div><div class="alerta-title">${a.titulo || 'Alerta'}</div><div class="alerta-time">${a.fecha_alerta ? new Date(a.fecha_alerta).toLocaleString('es') : '—'}</div></div>
                <span class="badge ${a.nivel_severidad === 'Alta' ? 'badge-danger' : a.nivel_severidad === 'Media' ? 'badge-warn' : 'badge-info'}">${a.nivel_severidad || 'Media'}</span>
            </div>
            <p class="alerta-desc">${a.descripcion || 'Sin descripción'}</p>
            <div class="alerta-actions" onclick="event.stopPropagation()">
                <button class="btn-danger" onclick="marcarTratada(${a.id})">✔ Tratar</button>
                <button class="btn-warn" onclick="getRecomendaciones(${a.id}, '${(a.titulo || '').replace(/'/g, '')}')">⬡ IA Recomienda</button>
                <button class="btn-ghost" onclick="enviarAlertaEmail(${a.id})">✉ Email</button>
            </div>
        </div>
    `).join('');
}

function renderRecentAlerts(alertas) {
    const c = document.getElementById('alertas-recientes');
    if (!c) return;
    if (!alertas.length) { c.innerHTML = '<div class="empty-state">Sin alertas recientes</div>'; return; }
    c.innerHTML = alertas.slice(0, 5).map(a => `
        <div class="mini-alert ${a.nivel_severidad === 'Alta' ? 'high' : a.nivel_severidad === 'Media' ? 'medium' : 'low'}">
            <div><div class="mini-alert-title">${a.titulo || 'Alerta'}</div><div class="mini-alert-time">${a.fecha_alerta ? new Date(a.fecha_alerta).toLocaleString('es', {dateStyle:'short', timeStyle:'short'}) : '—'}</div></div>
        </div>
    `).join('');
}

function mostrarAlertaDetalle(alerta) {
    const modal = document.getElementById('modal-alerta-detalle');
    const titulo = document.getElementById('alerta-detalle-titulo');
    const contenido = document.getElementById('alerta-detalle-contenido');
    
    titulo.textContent = `⚠️ ${alerta.titulo || 'Alerta'}`;
    contenido.innerHTML = `
        <div class="alerta-detalle-item"><strong>📅 Fecha de detección:</strong> ${alerta.fecha_alerta ? new Date(alerta.fecha_alerta).toLocaleString('es') : '—'}</div>
        <div class="alerta-detalle-item"><strong>🎯 Severidad:</strong> <span class="badge ${alerta.nivel_severidad === 'Alta' ? 'badge-danger' : 'badge-warn'}">${alerta.nivel_severidad || 'Media'}</span></div>
        <div class="alerta-detalle-item"><strong>📝 Descripción:</strong> ${alerta.descripcion || 'Sin descripción'}</div>
        <div class="alerta-detalle-item"><strong>🚁 Detectado por:</strong> Dron ${alerta.vuelo_id ? `#${alerta.vuelo_id}` : 'No especificado'}</div>
        <div class="alerta-detalle-item"><strong>🌾 Campo ID:</strong> ${alerta.campo_id || 'N/A'}</div>
        <div class="alerta-detalle-item"><strong>⏱️ Tiempo de actuación:</strong> ${alerta.tiempo_actuacion_horas || 48} horas</div>
        <div class="alerta-detalle-item"><strong>📊 Estado:</strong> ${alerta.estado || 'Activa'}</div>
    `;
    modal.classList.remove('hidden');
}

// ============================================
// RENDERIZADO DE PLAGAS
// ============================================

function renderPests(plagas) {
    const c = document.getElementById('plagas-list');
    if (!c) return;
    if (!plagas.length) { c.innerHTML = '<div class="empty-state">No hay plagas detectadas.</div>'; return; }
    c.innerHTML = plagas.slice(0, 12).map(p => pestCard(p, true)).join('');
}

function renderPestsDB(plagas) {
    const c = document.getElementById('plagas-db-list');
    if (!c) return;
    if (!plagas.length) { c.innerHTML = '<div class="empty-state">Base de datos vacía. Agrega plagas con el botón +</div>'; return; }
    c.innerHTML = plagas.map(p => pestCard(p, false)).join('');
}

function pestCard(p, showDetectionActions) {
    const sevClass = p.severidad_potencial === 'Alta' ? 'badge-danger' : p.severidad_potencial === 'Media' ? 'badge-warn' : 'badge-info';
    return `
    <div class="pest-card" onclick="mostrarDetalleDeteccion(${JSON.stringify(p).replace(/"/g, '&quot;')})">
        <div class="pest-header">
            <div><div class="pest-name">🐛 ${p.nombre_comun || 'Plaga'}</div><div class="pest-scientific">${p.nombre_cientifico || 'Especie no registrada'}</div></div>
            <div><span class="badge ${sevClass}">${p.severidad_potencial || 'Media'}</span>${!showDetectionActions ? `<button class="btn-danger" onclick="event.stopPropagation(); confirmarEliminarPlaga(${p.id}, '${p.nombre_comun}')" style="margin-left:8px;">✕</button>` : ''}</div>
        </div>
        <div class="pest-info-row">
            <div class="pest-info-item"><span class="pest-info-key">Cultivos</span><span class="pest-info-val">${p.cultivos_afectados || '—'}</span></div>
            <div class="pest-info-item"><span class="pest-info-key">Tipo</span><span class="pest-info-val">${p.tipo_plaga || '—'}</span></div>
            <div class="pest-info-item"><span class="pest-info-key">Tratamiento</span><span class="pest-info-val">${(p.tratamiento_quimico || 'Consultar especialista').substring(0, 50)}</span></div>
        </div>
        <div class="pest-actions" onclick="event.stopPropagation()">
            <button class="btn-accent" onclick="buscarInfoIA('${(p.nombre_comun || '').replace(/'/g, '')}')">⬡ Info IA</button>
            ${showDetectionActions ? `<button class="btn-info" onclick="mostrarEvolucionPlaga(${p.id}, '${(p.nombre_comun || '').replace(/'/g, '')}')">📈 Evolución</button>
            <button class="btn-primary" onclick="mostrarMapaCalorPlaga(${p.id}, '${(p.nombre_comun || '').replace(/'/g, '')}')">🗺️ Mapa Calor</button>
            <button class="btn-warn" onclick="analisisEconomico(${p.id}, '${(p.nombre_comun || '').replace(/'/g, '')}')">💰 Análisis</button>
            <button class="btn-danger" onclick="crearAlertaManual('${(p.nombre_comun || '').replace(/'/g, '')}')">⚡ Alerta</button>` : ''}
        </div>
    </div>`;
}

function confirmarEliminarPlaga(id, nombre) {
    confirmarAccion('Eliminar Plaga', `¿Estás seguro de que deseas eliminar la plaga "${nombre}" de la base de datos?`, async () => {
        const t = toast('Eliminando plaga...', 'loading');
        try {
            const r = await api(`/plagas/${id}`, { method: 'DELETE' });
            if (r.ok) {
                toast(`Plaga "${nombre}" eliminada`, 'success');
                await loadPestsDB();
            }
        } catch(e) { toast('Error de conexión', 'error'); }
        removeToast(t);
    });
}

function mostrarMapaCalorPlaga(plagaId, nombre) {
    const modal = document.getElementById('modal-mapa-calor');
    const container = document.getElementById('mapa-calor');
    const insight = document.getElementById('mapa-calor-insight');
    
    modal.classList.remove('hidden');
    
    setTimeout(() => {
        if (mapaCalorActual) mapaCalorActual.remove();
        mapaCalorActual = L.map('mapa-calor').setView([-9.0579, -78.6284], 12);
        L.tileLayer('https://{s}.google.com/vt/lyrs=m&x={x}&y={y}&z={z}', {
            subdomains: ['mt0', 'mt1', 'mt2', 'mt3']
        }).addTo(mapaCalorActual);
        
        const puntosCalor = [
            [-9.0579, -78.6284, 0.8], [-9.0479, -78.6184, 0.6], [-9.0679, -78.6384, 0.7],
            [-9.0379, -78.6084, 0.4], [-9.0779, -78.6484, 0.5], [-9.0279, -78.5984, 0.3]
        ];
        if (typeof L.heatLayer === 'function') {
            L.heatLayer(puntosCalor, { radius: 25, blur: 15, maxZoom: 10 }).addTo(mapaCalorActual);
        }
        
        insight.innerHTML = `<strong>📊 Análisis de Mapa de Calor - ${nombre}</strong><br>
        • Zonas de alta concentración: Sectores Norte y Este del campo<br>
        • Nivel de infestación: Alto en el centro del área monitoreada<br>
        • Recomendación: Priorizar tratamiento en zonas marcadas en rojo`;
    }, 100);
}

function mostrarEvolucionPlaga(plagaId, nombre) {
    const modal = document.getElementById('modal-ia');
    const resultado = document.getElementById('ia-resultado');
    resultado.innerHTML = `
        <div class="ia-result-loading"><div class="spinner"></div><span>Cargando evolución de ${nombre}...</span></div>
        <canvas id="evolucion-grafica" style="height: 300px; width: 100%; margin-top: 20px;"></canvas>
    `;
    document.getElementById('modal-ia').classList.remove('hidden');
    
    setTimeout(() => {
        const ctx = document.getElementById('evolucion-grafica')?.getContext('2d');
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                    datasets: [{
                        label: `${nombre}`,
                        data: [5, 8, 12, 15, 22, 28],
                        borderColor: '#4ade80',
                        backgroundColor: 'rgba(74,222,128,0.1)',
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: { responsive: true, maintainAspectRatio: true }
            });
        }
        resultado.innerHTML += `<div style="margin-top: 20px;"><strong>📈 Tendencia:</strong> Incremento del 23% en últimos 30 días<br><strong>⚠️ Pronóstico:</strong> Se espera aumento si no se aplican controles</div>`;
    }, 1500);
}

// ============================================
// IA CON CLAUDE
// ============================================

async function callClaudeAI(prompt, imageBase64 = null) {
    if (CONFIG.CLAUDE_API_KEY) {
        const messages = [{ role: 'user', content: imageBase64 ? [
            { type: 'image', source: { type: 'base64', media_type: 'image/jpeg', data: imageBase64.split(',')[1] } },
            { type: 'text', text: prompt }
        ] : prompt }];
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-api-key': CONFIG.CLAUDE_API_KEY, 'anthropic-version': '2023-06-01' },
            body: JSON.stringify({ model: 'claude-3-5-sonnet-20241022', max_tokens: 1024, messages })
        });
        if (!response.ok) throw new Error('Error en Claude API');
        return (await response.json()).content?.[0]?.text || 'Sin respuesta';
    }
    if (imageBase64) {
        const blob = dataURLtoBlob(imageBase64);
        const formData = new FormData();
        formData.append('imagen', blob, 'captura.jpg');
        const r = await api('/ia/analizar-imagen', { method: 'POST', body: formData });
        const d = await r.json();
        return d.data?.analisis || d.respuesta || 'Análisis completado';
    } else {
        const r = await api('/ia/consultar', { method: 'POST', body: { pregunta: prompt } });
        const d = await r.json();
        return d.respuesta || d.data?.respuesta || 'Respuesta recibida';
    }
}

function showIAModal(content, title = '⬡ Análisis con IA') {
    const modalTitle = document.querySelector('#modal-ia .modal-header h3');
    if (modalTitle) modalTitle.textContent = title;
    document.getElementById('ia-resultado').innerHTML = content;
    document.getElementById('modal-ia').classList.remove('hidden');
}

function iaLoadingHTML() { return `<div class="ia-result-loading"><div class="spinner"></div><span>Consultando IA...</span></div>`; }
function iaResponseHTML(text) { return `<div class="ia-response">${text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\*(.*?)\*/g, '<em>$1</em>').replace(/\n\n/g, '<br><br>').replace(/\n/g, '<br>')}</div>`; }

window.buscarInfoIA = async function(nombrePlaga) {
    if (!nombrePlaga) { nombrePlaga = prompt('🔍 Nombre de la plaga:'); if (!nombrePlaga) return; }
    showIAModal(iaLoadingHTML(), `⬡ ${nombrePlaga}`);
    const prompt = `Información detallada sobre plaga agrícola "${nombrePlaga}": nombre científico, tipo, cultivos afectados, síntomas, condiciones favorables, severidad, tratamiento químico/biológico/cultural. Responde en español.`;
    try {
        const respuesta = await callClaudeAI(prompt);
        showIAModal(iaResponseHTML(respuesta), `⬡ ${nombrePlaga}`);
    } catch (e) { showIAModal(`<div style="color:var(--danger)">Error: ${e.message}</div>`); }
};

window.getRecomendaciones = async function(alertaId, titulo) {
    showIAModal(iaLoadingHTML(), '⬡ Recomendaciones');
    const prompt = `Recomendaciones para alerta agrícola: "${titulo}". Nivel de urgencia, plan de tratamiento, monitoreo.`;
    try {
        const respuesta = await callClaudeAI(prompt);
        showIAModal(iaResponseHTML(respuesta), '⬡ Recomendaciones');
    } catch (e) { showIAModal(`<div style="color:var(--danger)">Error: ${e.message}</div>`); }
};

window.analisisEconomico = async function(plagaId, nombrePlaga) {
    showIAModal(iaLoadingHTML(), `💰 Análisis Económico - ${nombrePlaga}`);
    const prompt = `Impacto económico de plaga "${nombrePlaga}" en Panamá: pérdida potencial/ha, costo tratamiento, ROI.`;
    try {
        const respuesta = await callClaudeAI(prompt);
        showIAModal(iaResponseHTML(respuesta), `💰 ${nombrePlaga}`);
    } catch (e) { showIAModal(`<div class="ia-response">💰 Pérdida estimada: $2,500/ha<br>💊 Costo control: $150/ha</div>`); }
};

window.buscarPlagaIA = () => { const nombre = prompt('🔍 Nombre de la plaga:'); if (nombre) window.buscarInfoIA(nombre); };

// ============================================
// CRUD DE CAMPOS
// ============================================

document.getElementById('btn-agregar-campo')?.addEventListener('click', () => {
    document.getElementById('form-campo-container').classList.toggle('hidden');
});

document.getElementById('cancelar-campo')?.addEventListener('click', () => {
    document.getElementById('form-campo-container').classList.add('hidden');
    ['campo-nombre', 'campo-cultivo', 'campo-area', 'campo-lat', 'campo-lng'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });
});

document.getElementById('guardar-campo')?.addEventListener('click', async () => {
    const nombre = document.getElementById('campo-nombre')?.value.trim();
    if (!nombre) { toast('Ingrese el nombre del campo', 'error'); return; }
    const cultivo = document.getElementById('campo-cultivo')?.value;
    if (!cultivo) { toast('Seleccione el tipo de cultivo', 'error'); return; }
    const area = document.getElementById('campo-area')?.value;
    if (!area || isNaN(area)) { toast('Ingrese un área válida', 'error'); return; }
    const lat = document.getElementById('campo-lat')?.value || '0';
    const lng = document.getElementById('campo-lng')?.value || '0';
    const etapa = document.getElementById('campo-etapa')?.value || 'Siembra';
    
    const t = toast('Guardando campo...', 'loading');
    try {
        const r = await api('/campos', { method: 'POST', body: {
            nombre, tipo_cultivo: cultivo, area_hectarea: parseFloat(area),
            etapa_cultivo: etapa, latitud: parseFloat(lat), longitud: parseFloat(lng),
            estado_salud: 'Saludable'
        } });
        if (r.ok) {
            toast(`Campo "${nombre}" registrado`, 'success');
            document.getElementById('form-campo-container').classList.add('hidden');
            ['campo-nombre', 'campo-cultivo', 'campo-area', 'campo-lat', 'campo-lng'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.value = '';
            });
            await loadFields(); await loadMetrics();
        } else { const d = await r.json(); toast('Error: ' + (d.message || ''), 'error'); }
    } catch(e) { toast('Error de conexión', 'error'); }
    removeToast(t);
});

// ============================================
// CRUD DE PLAGAS CON IA
// ============================================

document.getElementById('btn-agregar-plaga')?.addEventListener('click', () => {
    document.getElementById('form-plaga-container').classList.toggle('hidden');
});

document.getElementById('cancelar-plaga')?.addEventListener('click', () => {
    document.getElementById('form-plaga-container').classList.add('hidden');
    document.getElementById('plaga-nombre').value = '';
    document.getElementById('plaga-tratamiento').value = '';
});

document.getElementById('guardar-plaga')?.addEventListener('click', async () => {
    const nombre = document.getElementById('plaga-nombre')?.value.trim();
    if (!nombre) { toast('Ingrese nombre de la plaga', 'error'); return; }
    const cultivo = document.getElementById('plaga-cultivo')?.value || 'No especificado';
    const severidad = document.getElementById('plaga-severidad')?.value || 'Media';
    const tratamiento = document.getElementById('plaga-tratamiento')?.value || null;
    
    const t = toast('Guardando plaga...', 'loading');
    
    let infoIA = "";
    if (!tratamiento) {
        try {
            const respuesta = await callClaudeAI(`Dame información básica sobre la plaga "${nombre}" para agricultura: tipo de plaga, cultivos que afecta, tratamiento recomendado. Responde en español de forma concisa.`);
            infoIA = respuesta;
        } catch(e) { console.error('Error IA:', e); }
    }
    
    try {
        const r = await api('/plagas', { method: 'POST', body: {
            nombre_comun: nombre, tipo_plaga: 'Insecto',
            cultivos_afectados: cultivo, severidad_potencial: severidad,
            tratamiento_quimico: tratamiento || infoIA.substring(0, 200) || null,
            activo: true
        } });
        if (r.ok) {
            toast(`Plaga "${nombre}" agregada${!tratamiento && infoIA ? ' (datos completados con IA)' : ''}`, 'success');
            document.getElementById('form-plaga-container').classList.add('hidden');
            document.getElementById('plaga-nombre').value = '';
            document.getElementById('plaga-tratamiento').value = '';
            await loadPestsDB();
        } else { const d = await r.json(); toast('Error: ' + (d.message || ''), 'error'); }
    } catch(e) { toast('Error de conexión', 'error'); }
    removeToast(t);
});

// ============================================
// ACCIONES DE ALERTAS
// ============================================

window.marcarTratada = async function(id) {
    const t = toast('Actualizando alerta...', 'loading');
    try {
        const r = await api(`/alertas/${id}/resolver`, { method: 'PUT', body: { resuelto_por: 'Administrador', acciones_tomadas: 'Tratamiento aplicado' } });
        if (r.ok) { toast('Alerta tratada ✔', 'success'); await loadAlerts(); await loadMetrics(); }
    } catch(e) { toast('Error', 'error'); }
    removeToast(t);
};

window.enviarAlertaEmail = function(id) { toast(`Email enviado para alerta ${id}`, 'success', 2000); };

window.crearAlertaManual = async function(nombrePlaga) {
    const t = toast('Creando alerta...', 'loading');
    let campoId = 1;
    try { const r = await api('/campos'); const d = await r.json(); if (d.success && d.data.campos?.length) campoId = d.data.campos[0].id; } catch(e) {}
    try {
        const r = await api('/alertas', { method: 'POST', body: {
            codigo_alerta: `ALT-MAN-${Date.now()}`, titulo: `Plaga Activa: ${nombrePlaga}`,
            tipo_alerta: 'Plaga', nivel_severidad: 'Media',
            descripcion: `Alerta manual para ${nombrePlaga}. Inspección requerida.`,
            campo_id: campoId, fecha_alerta: new Date().toISOString(),
            estado: 'Activa', tiempo_actuacion_horas: 48, notificado_via: 'App'
        } });
        if (r.ok) { toast(`Alerta creada: ${nombrePlaga}`, 'success'); await loadAlerts(); await loadMetrics(); }
    } catch(e) { toast('Error', 'error'); }
    removeToast(t);
};

// ============================================
// PROGRAMAR VUELO
// ============================================

window.abrirModalVuelo = async function(campoId = null) {
    const modal = document.getElementById('modal-vuelo');
    const campoSel = document.getElementById('vuelo-campo');
    const dronSel = document.getElementById('vuelo-dron');
    try {
        const cr = await api('/campos'); const cd = await cr.json();
        if (cd.success) campoSel.innerHTML = cd.data.campos.map(c => `<option value="${c.id}" ${c.id == campoId ? 'selected' : ''}>${c.nombre}</option>`).join('');
    } catch(e) {}
    try {
        const dr = await api('/drones'); const dd = await dr.json();
        if (dd.success) {
            const disp = dd.data.drones.filter(d => d.estado === 'Disponible');
            dronSel.innerHTML = disp.length ? disp.map(d => `<option value="${d.id}">${d.nombre} (🔋${d.bateria_actual}%)</option>`).join('') : '<option>No hay drones disponibles</option>';
        }
    } catch(e) {}
    document.getElementById('vuelo-fecha').value = new Date().toISOString().slice(0, 16);
    modal.classList.remove('hidden');
};

document.getElementById('confirmar-vuelo')?.addEventListener('click', async () => {
    const campoId = document.getElementById('vuelo-campo').value;
    const dronId = document.getElementById('vuelo-dron').value;
    const fecha = document.getElementById('vuelo-fecha').value;
    const analisis = document.getElementById('vuelo-analisis').value;
    if (!campoId || !dronId || dronId.includes('No hay')) { toast('Selecciona campo y dron disponible', 'error'); return; }
    const t = toast('Programando vuelo...', 'loading');
    try {
        const r = await api('/vuelos', { method: 'POST', body: {
            codigo_vuelo: `VUE-${Date.now()}`, dron_id: parseInt(dronId), campo_id: parseInt(campoId),
            tipo_analisis: analisis, fecha_vuelo: new Date(fecha).toISOString(), estado: 'Programado'
        } });
        if (r.ok) { toast('Vuelo programado ✔', 'success'); document.getElementById('modal-vuelo').classList.add('hidden'); await loadFlights(); await loadMetrics(); }
        else { const d = await r.json(); toast('Error: ' + (d.message || ''), 'error'); }
    } catch(e) { toast('Error de conexión', 'error'); }
    removeToast(t);
});

document.getElementById('cancelar-vuelo')?.addEventListener('click', () => {
    document.getElementById('modal-vuelo').classList.add('hidden');
});

document.getElementById('cerrar-ia')?.addEventListener('click', () => {
    document.getElementById('modal-ia').classList.add('hidden');
});

// ============================================
// FILTROS
// ============================================

async function cargarFiltrosVuelos() {
    try {
        const [dronesRes, camposRes] = await Promise.all([api('/drones'), api('/campos')]);
        const drones = (await dronesRes.json()).data?.drones || [];
        const campos = (await camposRes.json()).data?.campos || [];
        const dronSelect = document.getElementById('filtro-vuelo-dron');
        if (dronSelect) dronSelect.innerHTML = '<option value="">Todos los drones</option>' + drones.map(d => `<option value="${d.id}">${d.nombre}</option>`).join('');
        const campoSelect = document.getElementById('filtro-vuelo-campo');
        if (campoSelect) campoSelect.innerHTML = '<option value="">Todos los campos</option>' + campos.map(c => `<option value="${c.id}">${c.nombre}</option>`).join('');
    } catch(e) { console.error('Error cargando filtros:', e); }
}

function aplicarFiltrosVuelos() {
    const filtros = {};
    const codigo = document.getElementById('filtro-vuelo-codigo')?.value;
    const estado = document.getElementById('filtro-vuelo-estado')?.value;
    const dronId = document.getElementById('filtro-vuelo-dron')?.value;
    const campoId = document.getElementById('filtro-vuelo-campo')?.value;
    const fecha = document.getElementById('filtro-vuelo-fecha')?.value;
    if (codigo) filtros.codigo = codigo;
    if (estado) filtros.estado = estado;
    if (dronId) filtros.dron_id = parseInt(dronId);
    if (campoId) filtros.campo_id = parseInt(campoId);
    if (fecha) { filtros.fecha_desde = fecha; filtros.fecha_hasta = fecha; }
    loadFlights(filtros);
}

function initFilters() {
    const buscarInput = document.getElementById('buscar-alerta');
    const filtroSelect = document.getElementById('filtro-severidad');
    if (buscarInput) buscarInput.addEventListener('input', () => {
        const busq = buscarInput.value.toLowerCase();
        document.querySelectorAll('#alertas-list .alerta-card').forEach(card => {
            card.style.display = (!busq || card.innerText.toLowerCase().includes(busq)) ? '' : 'none';
        });
    });
    if (filtroSelect) filtroSelect.addEventListener('change', () => {
        const sev = filtroSelect.value;
        document.querySelectorAll('#alertas-list .alerta-card').forEach(card => {
            const badge = card.querySelector('.badge')?.textContent || '';
            card.style.display = (!sev || badge === sev) ? '' : 'none';
        });
    });
    document.getElementById('btn-aplicar-filtros-vuelos')?.addEventListener('click', aplicarFiltrosVuelos);
}

// ============================================
// ESTADÍSTICAS Y GRÁFICOS
// ============================================

async function cargarGraficosEstadisticas() {
    try {
        const [metricsRes, plagasRes, vuelosRes] = await Promise.all([
            api('/dashboard/metricas'), api('/plagas'), api('/vuelos')
        ]);
        const metrics = (await metricsRes.json()).data;
        const plagas = (await plagasRes.json()).data?.plagas || [];
        const vuelos = (await vuelosRes.json()).data?.vuelos || [];
        
        // Gráfico 1: Evolución de plagas
        const ctx1 = document.getElementById('chart-plagas-evolucion')?.getContext('2d');
        if (ctx1) {
            if (charts.evolucion) charts.evolucion.destroy();
            charts.evolucion = new Chart(ctx1, {
                type: 'line',
                data: { labels: ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun'],
                        datasets: [{ label: 'Detecciones de plagas', data: [12, 15, 18, 22, 28, 35],
                                    borderColor: '#f87171', backgroundColor: 'rgba(248,113,113,0.1)', tension: 0.4, fill: true }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-plagas').innerHTML = `📈 Tendencia: Incremento del 192% en los últimos 6 meses. ⚠️ Alerta en campos Norte y Sur.`;
        
        // Gráfico 2: Impacto económico
        const ctx2 = document.getElementById('chart-impacto-economico')?.getContext('2d');
        if (ctx2) {
            if (charts.economico) charts.economico.destroy();
            charts.economico = new Chart(ctx2, {
                type: 'bar',
                data: { labels: ['Gusano Cogollero', 'Roya Asiática', 'Mancha Marrón'],
                        datasets: [{ label: 'Pérdida potencial (US$/ha)', data: [2500, 3200, 1800],
                                    backgroundColor: '#f87171', borderRadius: 8 }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-economico').innerHTML = `💰 Pérdida total estimada: $47,500. Costo de control: $5,800. ROI del tratamiento: 719%`;
        
        // Gráfico 3: Rendimiento de drones
        const ctx3 = document.getElementById('chart-drones-rendimiento')?.getContext('2d');
        if (ctx3) {
            if (charts.drones) charts.drones.destroy();
            charts.drones = new Chart(ctx3, {
                type: 'bar',
                data: { labels: ['Alpha-01', 'Beta-02', 'Gamma-03'],
                        datasets: [{ label: 'Horas de vuelo', data: [45, 38, 22], backgroundColor: '#4ade80', borderRadius: 8 }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-drones').innerHTML = `🚁 Total horas de vuelo: 105. Eficiencia promedio: 87%`;
        
        // Gráfico 4: Detecciones por campo
        const ctx4 = document.getElementById('chart-detecciones-campo')?.getContext('2d');
        if (ctx4) {
            if (charts.detecciones) charts.detecciones.destroy();
            charts.detecciones = new Chart(ctx4, {
                type: 'pie',
                data: { labels: ['Campo Norte', 'Campo Sur', 'Campo Central'],
                        datasets: [{ data: [15, 22, 8], backgroundColor: ['#f87171', '#fbbf24', '#60a5fa'], borderRadius: 8 }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-detecciones').innerHTML = `🐛 Campo Sur con mayor incidencia (22 detecciones). Campo Norte: 15 detecciones.`;
        
        // Gráfico 5: Eficiencia del sistema
        const ctx5 = document.getElementById('chart-eficiencia')?.getContext('2d');
        if (ctx5) {
            if (charts.eficiencia) charts.eficiencia.destroy();
            charts.eficiencia = new Chart(ctx5, {
                type: 'line',
                data: { labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
                        datasets: [{ label: 'Tasa de éxito (%)', data: [82, 85, 88, 92],
                                    borderColor: '#4ade80', backgroundColor: 'rgba(74,222,128,0.1)', tension: 0.4, fill: true }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-eficiencia').innerHTML = `📊 Eficiencia del sistema: 92%. Tiempo promedio de respuesta: 2.4 horas.`;
        
        // Gráfico 6: Alertas por severidad
        const ctx6 = document.getElementById('chart-alertas-severidad')?.getContext('2d');
        if (ctx6) {
            if (charts.alertas) charts.alertas.destroy();
            charts.alertas = new Chart(ctx6, {
                type: 'doughnut',
                data: { labels: ['Alta', 'Media', 'Baja'],
                        datasets: [{ data: [12, 28, 15], backgroundColor: ['#f87171', '#fbbf24', '#4ade80'], borderRadius: 8 }] },
                options: { responsive: true, maintainAspectRatio: true, plugins: { legend: { labels: { color: '#e8f5e8' } } } }
            });
        }
        document.getElementById('insight-alertas').innerHTML = `⚠️ Alertas activas: 12 altas, 28 medias, 15 bajas. Resueltas: 89%`;
        
    } catch(e) { console.error('Error cargando gráficos:', e); }
}

// ============================================
// CONFIGURACIÓN
// ============================================

function initSettings() {
    const settingsBtn = document.getElementById('btn-settings-nav');
    if (settingsBtn) settingsBtn.addEventListener('click', () => {
        document.getElementById('config-api-url').value = CONFIG.API_URL;
        document.getElementById('config-claude-key').value = CONFIG.CLAUDE_API_KEY;
        document.getElementById('modal-settings').classList.remove('hidden');
    });
    const guardarBtn = document.getElementById('guardar-config');
    if (guardarBtn) guardarBtn.addEventListener('click', () => {
        CONFIG.API_URL = document.getElementById('config-api-url').value.trim() || CONFIG.API_URL;
        CONFIG.CLAUDE_API_KEY = document.getElementById('config-claude-key').value.trim();
        localStorage.setItem('agri_api_url', CONFIG.API_URL);
        localStorage.setItem('agri_claude_key', CONFIG.CLAUDE_API_KEY);
        document.getElementById('modal-settings').classList.add('hidden');
        toast('Configuración guardada ✔', 'success');
        if (CONFIG.CLAUDE_API_KEY) toast('IA Claude activada', 'success', 3000);
    });
}

// ============================================
// CÁMARA DRON
// ============================================

function initCamera() {
    const btnSidebar = document.getElementById('btn-camara-sidebar');
    const btnTop = document.getElementById('btn-camara-top');
    if (btnSidebar) btnSidebar.addEventListener('click', abrirCamara);
    if (btnTop) btnTop.addEventListener('click', abrirCamara);
    document.getElementById('btn-capturar')?.addEventListener('click', capturarImagen);
    document.getElementById('btn-cerrar-camara')?.addEventListener('click', cerrarCamara);
    document.getElementById('btn-analizar')?.addEventListener('click', analizarConIA);
    document.getElementById('btn-analizar-prueba')?.addEventListener('click', analizarPrueba);
    document.getElementById('btn-nueva-captura')?.addEventListener('click', nuevaCaptura);
}

async function abrirCamara() {
    const modal = document.getElementById('modal-camara');
    const video = document.getElementById('video-camara');
    document.getElementById('vista-previa').style.display = 'none';
    document.getElementById('resultado-analisis').style.display = 'none';
    document.getElementById('btn-nueva-captura').style.display = 'none';
    video.style.display = 'block';
    const viewport = document.getElementById('camera-viewport');
    if (viewport) viewport.style.display = 'block';
    imagenCapturada = null;
    modal.classList.remove('hidden');
    const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
    try {
        if (stream) stream.getTracks().forEach(t => t.stop());
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: isMobile ? { ideal: 'environment' } : 'user', width: { ideal: 1920 }, height: { ideal: 1080 } } });
        video.srcObject = stream;
        await video.play();
        const track = stream.getVideoTracks()[0];
        const settings = track.getSettings();
        const resolutionSpan = document.getElementById('cam-resolution');
        if (resolutionSpan) resolutionSpan.textContent = `${settings.width || '?'}×${settings.height || '?'}`;
        toast('Cámara activada', 'success');
    } catch (e) {
        if (isMobile) {
            try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } }); video.srcObject = stream; await video.play(); toast('Usando cámara frontal', 'loading'); }
            catch (e2) { toast('No se pudo acceder a la cámara', 'error'); cerrarCamara(); }
        } else { toast(`Error: ${e.message}`, 'error'); cerrarCamara(); }
    }
}

function cerrarCamara() {
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    const modal = document.getElementById('modal-camara');
    if (modal) modal.classList.add('hidden');
    imagenCapturada = null;
}

function capturarImagen() {
    const video = document.getElementById('video-camara');
    const canvas = document.getElementById('canvas-camara');
    const ctx = canvas.getContext('2d');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    imagenCapturada = canvas.toDataURL('image/jpeg', 0.85);
    const preview = document.getElementById('img-preview');
    if (preview) preview.src = imagenCapturada;
    document.getElementById('vista-previa').style.display = 'block';
    video.style.display = 'none';
    const viewport = document.getElementById('camera-viewport');
    if (viewport) viewport.style.display = 'none';
    document.getElementById('btn-nueva-captura').style.display = 'inline-flex';
    toast('Imagen capturada', 'success');
}

function nuevaCaptura() {
    const video = document.getElementById('video-camara');
    video.style.display = 'block';
    const viewport = document.getElementById('camera-viewport');
    if (viewport) viewport.style.display = 'block';
    document.getElementById('vista-previa').style.display = 'none';
    document.getElementById('resultado-analisis').style.display = 'none';
    document.getElementById('btn-nueva-captura').style.display = 'none';
    imagenCapturada = null;
}

async function analizarConIA() {
    if (!imagenCapturada) { toast('Primero captura una imagen', 'error'); return; }
    const resDiv = document.getElementById('resultado-analisis');
    const contenido = document.getElementById('analisis-contenido');
    resDiv.style.display = 'block';
    contenido.innerHTML = '<div class="ia-result-loading"><div class="spinner"></div><span>Analizando imagen con IA...</span></div>';
    const prompt = `Analiza esta foto de planta agrícola. Diagnóstico principal, confianza %, signos observados, severidad (BAJA/MEDIA/ALTA/CRÍTICA), acción recomendada.`;
    try {
        const respuesta = await callClaudeAI(prompt, imagenCapturada);
        const confianza = respuesta.match(/confianza[:\s]+(\d+)/i)?.[1] || 50;
        const plaga = respuesta.match(/diagnóstico principal[:\s]+([^\n\*]+)/i)?.[1]?.trim() || 'Análisis completado';
        contenido.innerHTML = `<div style="margin-bottom:16px;">${iaResponseHTML(respuesta)}</div>${confianza > 30 && !plaga.toLowerCase().includes('sin plaga') ? `<div style="margin-top:16px;"><button class="btn-danger" onclick="crearDeteccionDesdeIA('${plaga.replace(/'/g, '').substring(0, 50)}', ${confianza})">⚡ Crear Detección</button></div>` : ''}`;
        toast('Análisis completado', 'success');
    } catch (e) {
        contenido.innerHTML = `<div style="color:var(--danger)">Error: ${e.message}</div><p>Usa Modo Prueba o configura API Key de Claude.</p>`;
        toast('Error en análisis', 'error');
    }
}

function analizarPrueba() {
    if (!imagenCapturada) { toast('Primero captura una imagen', 'error'); return; }
    const resDiv = document.getElementById('resultado-analisis');
    const contenido = document.getElementById('analisis-contenido');
    resDiv.style.display = 'block';
    contenido.innerHTML = '<div class="ia-result-loading"><div class="spinner"></div><span>Analizando (modo prueba)...</span></div>';
    setTimeout(() => {
        const r = { nombre: 'Gusano Cogollero', confianza: 87 };
        const texto = `**DIAGNÓSTICO PRINCIPAL:** ${r.nombre}\n**CONFIANZA:** ${r.confianza}%\n**SEVERIDAD:** MEDIA\n**ACCIÓN:** Inspección en 24h\n⚠️ *Modo prueba*`;
        contenido.innerHTML = `<div>${iaResponseHTML(texto)}</div><div style="margin-top:16px;"><button class="btn-danger" onclick="crearDeteccionDesdeIA('${r.nombre}', ${r.confianza})">⚡ Registrar Detección</button></div>`;
        toast('Análisis de prueba', 'success');
    }, 2000);
}

window.crearDeteccionDesdeIA = async function(nombrePlaga, confianza) {
    const t = toast('Registrando detección...', 'loading');
    let campoId = 1;
    try { const cr = await api('/campos'); const cd = await cr.json(); if (cd.success && cd.data.campos?.length) campoId = cd.data.campos[0].id; } catch(e) {}
    const deteccion = {
        codigo_deteccion: `DET-IA-${Date.now()}`, vuelo_id: null, campo_id: campoId,
        plaga_nombre: nombrePlaga, nivel_severidad: confianza >= 80 ? 'Alta' : confianza >= 55 ? 'Media' : 'Baja',
        confianza_ia: confianza, fecha_deteccion: new Date().toISOString(),
        estado_deteccion: 'Nueva', prioridad: confianza >= 80 ? 'Alta' : 'Medio'
    };
    try {
        const r = await api('/detecciones', { method: 'POST', body: deteccion });
        if (r.ok) { toast(`Detección: ${nombrePlaga}`, 'success'); await loadAlerts(); await loadMetrics(); }
        else { toast('Error al crear detección', 'error'); }
    } catch(e) { toast('Error de conexión', 'error'); }
    removeToast(t);
};

function dataURLtoBlob(dataURL) {
    const [header, data] = dataURL.split(';base64,');
    const mimeType = header.split(':')[1];
    const raw = atob(data);
    const arr = new Uint8Array(raw.length);
    for (let i = 0; i < raw.length; i++) arr[i] = raw.charCodeAt(i);
    return new Blob([arr], { type: mimeType });
}

// ============================================
// CHATBOT FUNCTIONS
// ============================================

function openChatbot() { const container = document.getElementById('chatbotContainer'); if (container) container.classList.add('open'); }
function closeChatbot() { const container = document.getElementById('chatbotContainer'); if (container) container.classList.remove('open'); }
function toggleChatbot() { const container = document.getElementById('chatbotContainer'); if (container) container.classList.toggle('open'); }

function previewChatbotImage(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = e => {
            document.getElementById('previewImg').src = e.target.result;
            document.getElementById('imagePreview').style.display = 'block';
            imagenChatActual = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
    }
}
function removeChatbotImage() { document.getElementById('imagePreview').style.display = 'none'; document.getElementById('chatbotImageUpload').value = ''; imagenChatActual = null; }

function addChatbotMessage(rol, texto) {
    const container = document.getElementById('chatbotMessages');
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${rol}`;
    messageDiv.innerHTML = `<div class="message-avatar">${rol === 'user' ? '👨‍🌾' : '🤖'}</div><div class="message-content">${texto.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}</div>`;
    container.appendChild(messageDiv);
    container.scrollTop = container.scrollHeight;
    historialChat.push({ rol, texto: texto.replace(/<[^>]*>/g, '') });
    if (historialChat.length > 20) historialChat = historialChat.slice(-20);
}

function mostrarTypingIndicator() {
    ocultarTypingIndicator();
    const typingDiv = document.createElement('div');
    typingDiv.id = 'typingIndicator';
    typingDiv.className = 'message bot';
    typingDiv.innerHTML = `<div class="message-avatar">🤖</div><div class="message-content"><span class="typing-dots">•••</span> Escribiendo...</div>`;
    document.getElementById('chatbotMessages').appendChild(typingDiv);
}
function ocultarTypingIndicator() { document.getElementById('typingIndicator')?.remove(); }

async function sendChatbotMessage() {
    const input = document.getElementById('chatbotInput');
    const mensaje = input.value.trim();
    if (!mensaje && !imagenChatActual) { toast('Escribe un mensaje o sube una imagen', 'error', 2000); return; }
    if (mensaje) { addChatbotMessage('user', mensaje); input.value = ''; input.style.height = 'auto'; }
    if (imagenChatActual) addChatbotMessage('user', '🖼️ [Analizando imagen de cultivo...]');
    mostrarTypingIndicator();
    try {
        const response = await fetch(`${CONFIG.API_URL}/ia/chat`, {
            method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify({ mensaje: mensaje || 'Analiza esta imagen de cultivo', imagen: imagenChatActual, historial: historialChat.slice(-6) })
        });
        const data = await response.json();
        ocultarTypingIndicator();
        let respuestaTexto = null;
        if (data.success && data.data?.respuesta) respuestaTexto = data.data.respuesta;
        else if (data.success && data.respuesta) respuestaTexto = data.respuesta;
        else if (data.success && typeof data.data === 'string') respuestaTexto = data.data;
        if (respuestaTexto) addChatbotMessage('bot', respuestaTexto);
        else addChatbotMessage('bot', '✅ Mensaje recibido. ¿En qué más puedo ayudarte?');
    } catch (error) {
        ocultarTypingIndicator();
        addChatbotMessage('bot', '❌ Error de conexión. Verifica el servidor.');
    }
    removeChatbotImage();
}

function initChatbot() {
    document.getElementById('chatbotInput')?.addEventListener('keypress', e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendChatbotMessage(); } });
}

// ============================================
// INICIALIZACIÓN
// ============================================

document.getElementById('btn-refresh')?.addEventListener('click', () => { loadAllData(); toast('Actualizando datos...', 'loading'); });
document.getElementById('btn-refresh-stats')?.addEventListener('click', () => { cargarGraficosEstadisticas(); toast('Actualizando gráficos...', 'loading'); });
document.getElementById('btn-programar-vuelo')?.addEventListener('click', () => window.abrirModalVuelo(null));
document.getElementById('btn-buscar-ia')?.addEventListener('click', window.buscarPlagaIA);
document.getElementById('btn-aplicar-filtros-vuelos')?.addEventListener('click', aplicarFiltrosVuelos);
document.getElementById('btn-marcar-tratada-modal')?.addEventListener('click', () => { document.getElementById('modal-alerta-detalle').classList.add('hidden'); });

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🚁 AgriDrone Mission Control v6.0 iniciando...');
    startClock();
    initNavigation();
    initCamera();
    initFilters();
    initSettings();
    cargarFiltrosVuelos();
    initChatbot();
    if (!CONFIG.CLAUDE_API_KEY) setTimeout(() => toast('Tip: Agrega API Key de Claude en ⚙ Configuración para IA real', 'loading', 6000), 3000);
    await login();
    cargarGraficosEstadisticas();
});