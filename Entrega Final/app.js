/* ==========================================================================
   Elysarah · Citas Médicas — versión 2.0 (prototipo web)
   Toda la lógica corre en el navegador. Los datos se guardan en localStorage.
   ========================================================================== */
(() => {
  "use strict";

  const CLAVE_DATOS = "elysarah-v2-datos";
  const CLAVE_SESION = "elysarah-v2-sesion";

  // ------------------------------------------------------------------ usuarios de demostración
  const USUARIOS = [
    { usuario: "admin", clave: "Admin2026*", nombre: "Administrador del sistema", rol: "ADMIN" },
    { usuario: "recepcion", clave: "Elysarah2026*", nombre: "Recepción Sede Norte", rol: "RECEPCION" },
    { usuario: "laura.gomez", clave: "Elysarah2026*", nombre: "Laura Gómez Rueda", rol: "MEDICO", idMedico: 1 },
  ];
  const ETIQUETA_ROL = { ADMIN: "Administrador", RECEPCION: "Recepción", MEDICO: "Médico" };

  // ------------------------------------------------------------------ catálogo CIE-10 (selección)
  const CIE10 = [
    "A09 Diarrea y gastroenteritis de presunto origen infeccioso", "D50.9 Anemia por deficiencia de hierro",
    "E03.9 Hipotiroidismo, no especificado", "E11.9 Diabetes mellitus tipo 2 sin complicaciones",
    "E66.9 Obesidad, no especificada", "E78.5 Hiperlipidemia, no especificada", "F32.1 Episodio depresivo moderado",
    "F41.1 Trastorno de ansiedad generalizada", "F51.0 Insomnio no orgánico", "G43.9 Migraña, no especificada",
    "G44.2 Cefalea debida a tensión", "H10.9 Conjuntivitis, no especificada", "H52.1 Miopía", "H52.4 Presbicia",
    "H66.9 Otitis media, no especificada", "I10 Hipertensión esencial (primaria)", "J00 Rinofaringitis aguda (resfriado común)",
    "J02.9 Faringitis aguda, no especificada", "J06.9 Infección aguda de las vías respiratorias superiores",
    "J30.4 Rinitis alérgica, no especificada", "J45.9 Asma, no especificada", "K02.1 Caries de la dentina",
    "K05.1 Gingivitis crónica", "K21.9 Enfermedad del reflujo gastroesofágico sin esofagitis", "K29.7 Gastritis, no especificada",
    "K59.0 Constipación (estreñimiento)", "L20.9 Dermatitis atópica, no especificada", "L70.0 Acné vulgar",
    "M54.2 Cervicalgia", "M54.5 Lumbago no especificado", "N39.0 Infección de vías urinarias, sitio no especificado",
    "R51 Cefalea", "S93.4 Esguince y torcedura del tobillo", "Z00.0 Examen médico general",
    "Z00.1 Control de salud de rutina del niño", "Z01.2 Examen odontológico", "Z34.9 Supervisión de embarazo normal",
    "Z71.3 Consulta para instrucción y vigilancia de la dieta",
  ];

  // ------------------------------------------------------------------ utilidades de fecha
  const pad = (n) => String(n).padStart(2, "0");
  const aISO = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const deISO = (s) => { const [a, m, d] = s.split("-").map(Number); return new Date(a, m - 1, d); };
  const hoyISO = () => aISO(new Date());
  const esHabil = (d) => d.getDay() !== 0 && d.getDay() !== 6;
  const aMin = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
  const deMin = (min) => `${pad(Math.floor(min / 60))}:${pad(min % 60)}`;
  function sumarHabiles(fecha, n) {
    const d = new Date(fecha); let paso = n >= 0 ? 1 : -1; let faltan = Math.abs(n);
    while (faltan > 0) { d.setDate(d.getDate() + paso); if (esHabil(d)) faltan--; }
    return d;
  }
  function diaReferencia() { const d = new Date(); while (!esHabil(d)) d.setDate(d.getDate() + 1); return d; }
  const MESES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
  const fechaCorta = (iso) => { const d = deISO(iso); return `${pad(d.getDate())} ${MESES[d.getMonth()]} ${d.getFullYear()}`; };
  const fechaLarga = (iso) => { const d = deISO(iso); return `${DIAS[d.getDay()]} ${d.getDate()} de ${["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"][d.getMonth()]}`; };
  function hora12(hhmm) { let [h, m] = hhmm.split(":").map(Number); const s = h < 12 ? "a. m." : "p. m."; h = h % 12 || 12; return `${h}:${pad(m)} ${s}`; }
  function edad(iso) { if (!iso) return null; const n = deISO(iso), h = new Date(); let e = h.getFullYear() - n.getFullYear(); if (h.getMonth() < n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() < n.getDate())) e--; return e; }

  // Escapa texto antes de ponerlo en el HTML (evita que un dato escrito por el usuario se ejecute)
  const esc = (t) => String(t ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // ------------------------------------------------------------------ datos iniciales de demostración
  function datosIniciales() {
    const consultorios = [
      { id: 1, numero: "101", piso: 1, sede: "Sede Norte" }, { id: 2, numero: "107", piso: 1, sede: "Sede Norte" },
      { id: 3, numero: "205", piso: 2, sede: "Sede Norte" }, { id: 4, numero: "302", piso: 3, sede: "Sede Norte" },
      { id: 5, numero: "109", piso: 1, sede: "Sede Sur" }, { id: 6, numero: "211", piso: 2, sede: "Sede Sur" },
      { id: 7, numero: "309", piso: 3, sede: "Sede Sur" }, { id: 8, numero: "311", piso: 3, sede: "Sede Sur" },
    ];
    const medicos = [
      { id: 1, nombre: "Laura Gómez Rueda", especialidad: "Medicina General", licencia: "MED-1023", telefono: "3011234567", consultorio: 1 },
      { id: 2, nombre: "Martha Cardona Moreno", especialidad: "Medicina General", licencia: "MED-2032", telefono: "3157784410", consultorio: 2 },
      { id: 3, nombre: "Andrés Pineda Castro", especialidad: "Cardiología", licencia: "MED-1045", telefono: "3017654321", consultorio: 3 },
      { id: 4, nombre: "Héctor Vargas Lozano", especialidad: "Pediatría", licencia: "MED-2023", telefono: "3204418873", consultorio: 4 },
      { id: 5, nombre: "Verónica Sánchez Martínez", especialidad: "Medicina Interna", licencia: "MED-2041", telefono: "3112056698", consultorio: 5 },
      { id: 6, nombre: "Susana Salazar Giraldo", especialidad: "Odontología", licencia: "MED-2018", telefono: "3185529034", consultorio: 6 },
      { id: 7, nombre: "Gloria Arias Tobón", especialidad: "Psicología", licencia: "MED-2015", telefono: "3009917256", consultorio: 7 },
      { id: 8, nombre: "Ana Zapata Gómez", especialidad: "Dermatología", licencia: "MED-2001", telefono: "3016643381", consultorio: 8 },
    ];
    const pacientes = [
      { id: 1, tipo: "CC", documento: "1017234567", nombres: "Mariana", apellidos: "Torres Vélez", nacimiento: "1994-03-12", telefono: "3159876543", eps: "Sura" },
      { id: 2, tipo: "CC", documento: "1004626789", nombres: "Juan", apellidos: "Marín Cardoso", nacimiento: "1990-07-21", telefono: "3154892210", eps: "Nueva EPS" },
      { id: 3, tipo: "CC", documento: "79854120", nombres: "Carlos", apellidos: "Pérez Mendoza", nacimiento: "1971-11-05", telefono: "3006124409", eps: "Sanitas" },
      { id: 4, tipo: "CC", documento: "1088123456", nombres: "Paula", apellidos: "Gómez Ríos", nacimiento: "1999-01-30", telefono: "3127408891", eps: "Sura" },
      { id: 5, tipo: "TI", documento: "1088765432", nombres: "Sofía", apellidos: "Restrepo Ocampo", nacimiento: "2014-06-18", telefono: "3166021187", eps: "Compensar" },
      { id: 6, tipo: "CC", documento: "1093221478", nombres: "Daniel", apellidos: "Cardona Henao", nacimiento: "1986-09-09", telefono: "3218845502", eps: "Nueva EPS" },
      { id: 7, tipo: "CC", documento: "24356781", nombres: "Gloria", apellidos: "Muñoz Arango", nacimiento: "1956-04-02", telefono: "3135502291", eps: "Salud Total" },
      { id: 8, tipo: "RC", documento: "1116543210", nombres: "Tomás", apellidos: "Ospina Valencia", nacimiento: "2022-02-14", telefono: "3192274415", eps: "Sanitas" },
    ];

    // Citas relativas al día hábil de hoy, para que la demostración siempre tenga agenda
    const ref = diaReferencia();
    const plan = [
      // [días hábiles desde hoy, hora, minutos, paciente, médico, motivo, estado]
      [-4, "08:00", 30, 3, 3, "Control de presión arterial", "Atendida"],
      [-4, "09:00", 20, 2, 1, "Dolor de cabeza frecuente", "Atendida"],
      [-3, "10:00", 30, 7, 5, "Control de diabetes", "Atendida"],
      [-3, "14:00", 20, 8, 4, "Control de crecimiento y desarrollo", "Atendida"],
      [-2, "08:30", 30, 4, 6, "Limpieza y control", "Cancelada"],
      [-2, "11:00", 20, 1, 1, "Control de salud general", "Atendida"],
      [-1, "09:30", 45, 6, 7, "Estrés laboral", "Atendida"],
      [-1, "15:00", 20, 5, 8, "Acné", "Atendida"],
      [0, "08:00", 20, 2, 1, "Control de resultados", "Programada"],
      [0, "08:30", 20, 4, 1, "Gripa y malestar general", "Programada"],
      [0, "09:00", 30, 3, 3, "Palpitaciones", "Programada"],
      [0, "10:00", 30, 7, 5, "Revisión de exámenes", "Programada"],
      [0, "14:00", 20, 5, 4, "Tos y fiebre", "Programada"],
      [0, "14:30", 30, 6, 6, "Sensibilidad dental", "Programada"],
      [1, "08:00", 20, 1, 2, "Molestias al orinar", "Programada"],
      [1, "11:00", 45, 4, 7, "Ansiedad", "Programada"],
      [2, "09:00", 20, 8, 4, "Control de crecimiento y desarrollo", "Programada"],
      [3, "10:30", 20, 3, 1, "Control de salud general", "Programada"],
      [4, "15:00", 20, 2, 8, "Revisión de lunar", "Cancelada"],
    ];
    const citas = plan.map((p, i) => {
      const fecha = aISO(sumarHabiles(ref, p[0]));
      return { id: i + 1, fecha, inicio: p[1], fin: deMin(aMin(p[1]) + p[2]), paciente: p[3], medico: p[4],
        consultorio: medicos.find((m) => m.id === p[4]).consultorio, motivo: p[5], estado: p[6] };
    });
    const notas = {
      "Control de presión arterial": ["Asiste a control; refiere buena adherencia al tratamiento.", "I10 Hipertensión esencial (primaria)", "Continuar tratamiento, dieta baja en sal y actividad física.", "Presión controlada. Control en 3 meses."],
      "Dolor de cabeza frecuente": ["Cefalea frontal opresiva que empeora con el estrés.", "G44.2 Cefalea debida a tensión", "Analgésico según necesidad, pausas activas e higiene del sueño.", "Control si aumenta la frecuencia."],
      "Control de diabetes": ["Control de glicemia; refiere sed frecuente.", "E11.9 Diabetes mellitus tipo 2 sin complicaciones", "Plan nutricional y ajuste del tratamiento oral.", "Se solicita hemoglobina glicosilada."],
      "Control de crecimiento y desarrollo": ["Control de crecimiento y desarrollo.", "Z00.1 Control de salud de rutina del niño", "Vacunas al día. Recomendaciones de alimentación.", "Peso y talla adecuados para la edad."],
      "Control de salud general": ["Paciente asintomática que asiste a control anual.", "Z00.0 Examen médico general", "Hábitos saludables; se solicitan exámenes de rutina.", "Control en 12 meses."],
      "Estrés laboral": ["Agotamiento y tensión relacionados con el trabajo.", "F41.1 Trastorno de ansiedad generalizada", "Técnicas de respiración y manejo del tiempo.", "Seguimiento en 2 semanas."],
      "Acné": ["Lesiones tipo espinillas en el rostro.", "L70.0 Acné vulgar", "Gel tópico en la noche y limpieza facial suave.", "Control en 2 meses."],
    };
    const atenciones = [];
    citas.filter((c) => c.estado === "Atendida").forEach((c) => {
      const n = notas[c.motivo];
      atenciones.push({ id: atenciones.length + 1, cita: c.id, sintomas: n[0], diagnostico: n[1], tratamiento: n[2], observaciones: n[3], registro: `${c.fecha}T${c.fin}` });
    });
    return { version: 2, consultorios, medicos, pacientes, citas, atenciones };
  }

  // ------------------------------------------------------------------ persistencia
  let datos;
  function cargar() {
    try {
      const guardado = JSON.parse(localStorage.getItem(CLAVE_DATOS));
      datos = guardado && guardado.version === 2 ? guardado : datosIniciales();
    } catch (e) { datos = datosIniciales(); }
    guardar();
  }
  function guardar() { try { localStorage.setItem(CLAVE_DATOS, JSON.stringify(datos)); } catch (e) { /* modo privado */ } }
  const siguienteId = (lista) => lista.reduce((m, x) => Math.max(m, x.id), 0) + 1;

  const paciente = (id) => datos.pacientes.find((p) => p.id === id);
  const medico = (id) => datos.medicos.find((m) => m.id === id);
  const consultorio = (id) => datos.consultorios.find((c) => c.id === id);
  const nombrePaciente = (p) => `${p.nombres} ${p.apellidos}`;
  const textoConsultorio = (c) => `Consultorio ${c.numero} · ${c.sede}`;

  // ------------------------------------------------------------------ sesión y roles
  let usuarioActual = null;
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  function iniciarSesion(u) {
    usuarioActual = u;
    try { sessionStorage.setItem(CLAVE_SESION, u.usuario); } catch (e) { /* sin almacenamiento */ }
    $("#vista-login").classList.add("hidden");
    $("#app").classList.remove("hidden");
    document.body.dataset.rol = u.rol;
    $("#usuario-nombre").textContent = u.nombre;
    $("#usuario-rol").textContent = ETIQUETA_ROL[u.rol];
    $("#usuario-iniciales").textContent = u.nombre.split(" ").slice(0, 2).map((x) => x[0]).join("").toUpperCase();
    $$("[data-roles]").forEach((el) => el.classList.toggle("hidden", !el.dataset.roles.split(" ").includes(u.rol)));
    ir("panel");
  }
  function cerrarSesion() {
    usuarioActual = null;
    try { sessionStorage.removeItem(CLAVE_SESION); } catch (e) { /* nada */ }
    $("#app").classList.add("hidden");
    $("#vista-login").classList.remove("hidden");
    $("#form-login").reset();
  }
  const filtroMedicoDelUsuario = () => (usuarioActual && usuarioActual.rol === "MEDICO" ? usuarioActual.idMedico : null);
  const puede = (...roles) => usuarioActual && roles.includes(usuarioActual.rol);

  // ------------------------------------------------------------------ navegación
  const TITULOS = {
    panel: ["Panel principal", ""], citas: ["Citas", "Consulta, filtra, cancela o atiende citas"],
    agendar: ["Agendar cita", "El sistema valida el horario y la disponibilidad"], pacientes: ["Pacientes", "Registro y búsqueda de pacientes"],
    historial: ["Historial de atención", "Atenciones registradas por paciente"], medicos: ["Médicos y consultorios", "Profesionales y espacios por sede"],
    acerca: ["Novedades y proyecto", "Qué cambió en esta versión"],
  };
  function ir(vista) {
    const boton = $(`.menu-item[data-vista="${vista}"]`);
    if (boton && boton.classList.contains("hidden")) vista = "panel"; // sin permiso
    $$(".vista").forEach((v) => v.classList.toggle("activa", v.id === vista));
    $$(".menu-item").forEach((b) => b.classList.toggle("activo", b.dataset.vista === vista));
    let [t, s] = TITULOS[vista];
    if (vista === "citas" && puede("MEDICO")) t = "Mi agenda";
    $("#titulo-vista").textContent = t;
    $("#subtitulo-vista").textContent = vista === "panel" ? capitalizar(fechaLarga(hoyISO())) : s;
    $("#menu-lateral").classList.remove("abierto");
    pintar(vista);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const capitalizar = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  function pintar(vista) {
    ({ panel: pintarPanel, citas: pintarCitas, agendar: prepararAgendar, pacientes: pintarPacientes,
       historial: pintarHistorial, medicos: pintarMedicos, acerca: () => {} })[vista]();
  }

  // ------------------------------------------------------------------ avisos
  function avisar(texto, tipo = "exito") {
    const a = document.createElement("div");
    a.className = `aviso aviso-${tipo}`; a.textContent = texto;
    $("#avisos").appendChild(a);
    setTimeout(() => a.classList.add("saliendo"), 3500);
    setTimeout(() => a.remove(), 4000);
  }
  function mostrarError(selector, texto) { const e = $(selector); e.textContent = texto; e.classList.toggle("hidden", !texto); }

  // ------------------------------------------------------------------ componentes
  const etiquetaEstado = (e) => `<span class="estado estado-${e.toLowerCase()}">${e}</span>`;
  function filaAgenda(c, mostrarFecha) {
    const p = paciente(c.paciente), m = medico(c.medico);
    return `<div class="agenda-item">
      <div class="agenda-hora"><strong>${mostrarFecha ? fechaCorta(c.fecha).slice(0, 6) : c.inicio}</strong><span>${mostrarFecha ? c.inicio : c.fin}</span></div>
      <div class="agenda-detalle"><strong>${esc(nombrePaciente(p))}</strong><span>Dr(a). ${esc(m.nombre)} · ${esc(m.especialidad)}</span></div>
      ${etiquetaEstado(c.estado)}
    </div>`;
  }
  const citasVisibles = () => { const fm = filtroMedicoDelUsuario(); return datos.citas.filter((c) => !fm || c.medico === fm); };
  const ordenarCitas = (a, b) => (a.fecha + a.inicio).localeCompare(b.fecha + b.inicio);

  // ------------------------------------------------------------------ panel
  function pintarPanel() {
    const ref = aISO(diaReferencia()), hoy = hoyISO();
    const esHoy = ref === hoy;
    const citas = citasVisibles();
    const delDia = citas.filter((c) => c.fecha === ref && c.estado !== "Cancelada").sort(ordenarCitas);
    const pendientes = citas.filter((c) => c.estado === "Programada" && c.fecha >= hoy);
    const ind = [
      ["Citas " + (esHoy ? "de hoy" : "del " + fechaLarga(ref)), delDia.length, "morado"],
      ["Citas pendientes", pendientes.length, "ambar"],
      ["Atendidas", citas.filter((c) => c.estado === "Atendida").length, "verde"],
      ["Canceladas", citas.filter((c) => c.estado === "Cancelada").length, "rojo"],
    ];
    if (!puede("MEDICO")) ind.unshift(["Pacientes registrados", datos.pacientes.length, "turquesa"]);
    $("#indicadores").innerHTML = ind.map(([t, v, c]) => `<div class="indicador"><span class="punto punto-${c}"></span><strong>${v}</strong><span>${t}</span></div>`).join("");
    $("#saludo").textContent = `Hola, ${usuarioActual.nombre.split(" ")[0]} 👋`;
    $("#saludo-texto").textContent = puede("MEDICO") ? "Estas son sus citas." : "Este es el resumen de la actividad de la clínica.";
    $("#titulo-agenda").textContent = esHoy ? "Agenda de hoy" : `Agenda del ${fechaLarga(ref)}`;
    $("#agenda-dia").innerHTML = delDia.length ? delDia.map((c) => filaAgenda(c, false)).join("") : `<p class="vacio">No hay citas para este día.</p>`;
    const proximas = pendientes.filter((c) => c.fecha > ref).sort(ordenarCitas).slice(0, 6);
    $("#proximas").innerHTML = proximas.length ? proximas.map((c) => filaAgenda(c, true)).join("") : `<p class="vacio">No hay citas próximas.</p>`;
  }

  // ------------------------------------------------------------------ lista de citas
  function pintarCitas() {
    const sel = $("#filtro-medico");
    if (!sel.dataset.listo) {
      sel.innerHTML = `<option value="">Todos</option>` + datos.medicos.map((m) => `<option value="${m.id}">${esc(m.nombre)}</option>`).join("");
      sel.dataset.listo = "1";
    }
    const f = $("#filtro-fecha").value, e = $("#filtro-estado").value, mid = Number(sel.value) || null, t = $("#filtro-texto").value.trim().toLowerCase();
    const lista = citasVisibles().filter((c) => {
      const p = paciente(c.paciente);
      return (!f || c.fecha === f) && (!e || c.estado === e) && (!mid || c.medico === mid)
        && (!t || nombrePaciente(p).toLowerCase().includes(t) || p.documento.includes(t));
    }).sort((a, b) => ordenarCitas(b, a));
    const hoy = hoyISO();
    $("#conteo-citas").textContent = `${lista.length} citas encontradas`;
    $("#citas-vacio").classList.toggle("hidden", lista.length > 0);
    $("#tabla-citas").innerHTML = lista.map((c) => {
      const p = paciente(c.paciente), m = medico(c.medico), co = consultorio(c.consultorio);
      const acciones = [];
      if (c.estado === "Programada" && c.fecha <= hoy && puede("ADMIN", "MEDICO")) acciones.push(`<button class="btn btn-acento btn-pequeno" data-atender="${c.id}">Atender</button>`);
      if (c.estado === "Programada" && puede("ADMIN", "RECEPCION")) acciones.push(`<button class="btn btn-borde-rojo btn-pequeno" data-cancelar="${c.id}">Cancelar</button>`);
      if (c.estado === "Atendida" && puede("ADMIN", "MEDICO")) acciones.push(`<button class="btn btn-borde btn-pequeno" data-ver-historial="${p.id}">Historial</button>`);
      return `<tr>
        <td><strong>${fechaCorta(c.fecha)}</strong><span class="sub">${hora12(c.inicio)} - ${hora12(c.fin)}</span></td>
        <td><strong>${esc(nombrePaciente(p))}</strong><span class="sub">${p.tipo} ${esc(p.documento)}</span></td>
        <td>Dr(a). ${esc(m.nombre)}<span class="sub">${esc(m.especialidad)}</span></td>
        <td class="sub-texto">${esc(textoConsultorio(co))}</td>
        <td>${etiquetaEstado(c.estado)}</td>
        <td class="derecha acciones-fila">${acciones.join("") || '<span class="sub">—</span>'}</td>
      </tr>`;
    }).join("");
  }

  function cancelarCita(id) {
    const c = datos.citas.find((x) => x.id === id);
    if (!c || c.estado !== "Programada") return;
    if (!confirm(`¿Cancelar la cita de ${nombrePaciente(paciente(c.paciente))} del ${fechaCorta(c.fecha)} a las ${hora12(c.inicio)}?`)) return;
    c.estado = "Cancelada"; guardar(); pintarCitas();
    avisar("La cita fue cancelada y el horario quedó libre.");
  }

  // ------------------------------------------------------------------ agendar cita (reglas de negocio)
  function prepararAgendar() {
    $("#cita-paciente").innerHTML = `<option value="">Seleccione el paciente…</option>` +
      [...datos.pacientes].sort((a, b) => a.apellidos.localeCompare(b.apellidos))
        .map((p) => `<option value="${p.id}">${esc(p.apellidos)}, ${esc(p.nombres)} — ${p.tipo} ${esc(p.documento)}</option>`).join("");
    $("#cita-medico").innerHTML = `<option value="">Seleccione el médico…</option>` +
      [...datos.medicos].sort((a, b) => a.especialidad.localeCompare(b.especialidad))
        .map((m) => `<option value="${m.id}">${esc(m.especialidad)} — Dr(a). ${esc(m.nombre)}</option>`).join("");
    const pre = $("#form-cita").dataset.paciente;
    if (pre) { $("#cita-paciente").value = pre; delete $("#form-cita").dataset.paciente; }
    if (!$("#cita-fecha").value) $("#cita-fecha").value = aISO(sumarHabiles(new Date(), 1));
    $("#cita-fecha").min = hoyISO();
    actualizarConsultorio();
    mostrarError("#cita-error", "");
  }
  function actualizarConsultorio() {
    const m = medico(Number($("#cita-medico").value));
    $("#cita-consultorio").textContent = m ? textoConsultorio(consultorio(m.consultorio)) + ` · Piso ${consultorio(m.consultorio).piso}` : "Se asigna según el médico";
  }
  function validarCita(c) {
    if (!c.paciente) return "Seleccione el paciente.";
    if (!c.medico) return "Seleccione el médico.";
    if (!c.fecha) return "Seleccione la fecha.";
    if (!c.inicio) return "Indique la hora de inicio.";
    if (!esHabil(deISO(c.fecha))) return "La clínica atiende de lunes a viernes. Elija otra fecha.";
    const ini = aMin(c.inicio), fin = aMin(c.fin);
    const enManana = ini >= 480 && fin <= 720, enTarde = ini >= 840 && fin <= 960;
    if (!enManana && !enTarde) return "La clínica atiende de 8:00 a. m. a 12:00 m. y de 2:00 p. m. a 4:00 p. m. La cita debe quedar completa dentro de una jornada.";
    const ahora = new Date(), momento = deISO(c.fecha); momento.setHours(Math.floor(ini / 60), ini % 60);
    if (momento < ahora) return "No se pueden agendar citas en una fecha u hora que ya pasó.";
    const cruces = datos.citas.filter((x) => x.estado !== "Cancelada" && x.fecha === c.fecha && aMin(x.inicio) < fin && aMin(x.fin) > ini);
    if (cruces.some((x) => x.medico === c.medico)) return "El médico ya tiene una cita que se cruza con ese horario.";
    if (cruces.some((x) => x.consultorio === c.consultorio)) return "El consultorio ya está ocupado en ese horario.";
    if (cruces.some((x) => x.paciente === c.paciente)) return "El paciente ya tiene otra cita en ese horario.";
    return null;
  }
  function guardarCita(ev) {
    ev.preventDefault();
    const m = medico(Number($("#cita-medico").value));
    const inicio = $("#cita-hora").value;
    const c = {
      paciente: Number($("#cita-paciente").value) || null, medico: m ? m.id : null, consultorio: m ? m.consultorio : null,
      fecha: $("#cita-fecha").value, inicio, fin: inicio ? deMin(aMin(inicio) + Number($("#cita-duracion").value)) : "",
      motivo: $("#cita-motivo").value.trim() || "Consulta", estado: "Programada",
    };
    const error = validarCita(c);
    mostrarError("#cita-error", error || "");
    if (error) return;
    c.id = siguienteId(datos.citas);
    datos.citas.push(c); guardar();
    $("#form-cita").reset(); $("#cita-fecha").value = "";
    avisar(`Cita agendada: ${nombrePaciente(paciente(c.paciente))}, ${fechaCorta(c.fecha)} a las ${hora12(c.inicio)}.`);
    $("#filtro-fecha").value = c.fecha;
    ir("citas");
  }

  // ------------------------------------------------------------------ pacientes
  function pintarPacientes() {
    const t = $("#buscar-paciente").value.trim().toLowerCase();
    const lista = datos.pacientes.filter((p) => !t || nombrePaciente(p).toLowerCase().includes(t) || p.documento.includes(t))
      .sort((a, b) => a.apellidos.localeCompare(b.apellidos));
    $("#conteo-pacientes").textContent = `${datos.pacientes.length} pacientes`;
    $("#tabla-pacientes").innerHTML = lista.map((p) => {
      const e = edad(p.nacimiento);
      return `<tr>
        <td>${p.tipo} ${esc(p.documento)}</td>
        <td><strong>${esc(nombrePaciente(p))}</strong></td>
        <td>${e === null ? "—" : e + " años"}</td>
        <td>${esc(p.telefono || "—")}</td>
        <td>${esc(p.eps || "—")}</td>
        <td class="derecha"><button class="btn btn-acento btn-pequeno" data-agendar-paciente="${p.id}">Agendar</button></td>
      </tr>`;
    }).join("") || `<tr><td colspan="6" class="vacio">No se encontraron pacientes.</td></tr>`;
  }
  function guardarPaciente(ev) {
    ev.preventDefault();
    const p = {
      tipo: $("#pac-tipo").value, documento: $("#pac-doc").value.trim(), nombres: $("#pac-nombres").value.trim(),
      apellidos: $("#pac-apellidos").value.trim(), nacimiento: $("#pac-nacimiento").value, telefono: $("#pac-tel").value.trim(), eps: $("#pac-eps").value,
    };
    let error = null;
    if (!/^[0-9]{5,15}$/.test(p.documento)) error = "El documento debe tener solo números (entre 5 y 15 dígitos).";
    else if (datos.pacientes.some((x) => x.documento === p.documento)) error = "Ya existe un paciente con ese número de documento.";
    else if (!p.nombres || !p.apellidos) error = "Escriba los nombres y los apellidos.";
    else if (p.telefono && !/^[0-9]{7,10}$/.test(p.telefono)) error = "El teléfono debe tener entre 7 y 10 dígitos.";
    else if (p.nacimiento && p.nacimiento > hoyISO()) error = "La fecha de nacimiento no puede ser futura.";
    mostrarError("#paciente-error", error || "");
    if (error) return;
    p.id = siguienteId(datos.pacientes);
    datos.pacientes.push(p); guardar();
    $("#form-paciente").reset();
    $("#buscar-paciente").value = "";
    pintarPacientes();
    avisar(`Paciente ${nombrePaciente(p)} registrado.`);
  }

  // ------------------------------------------------------------------ historial y atención
  let citaEnAtencion = null;
  function pintarHistorial() {
    const sel = $("#hist-paciente");
    const fm = filtroMedicoDelUsuario();
    // El médico ve los pacientes que tienen citas con él; el administrador ve todos
    const ids = fm ? new Set(datos.citas.filter((c) => c.medico === fm).map((c) => c.paciente)) : null;
    const lista = datos.pacientes.filter((p) => !ids || ids.has(p.id)).sort((a, b) => a.apellidos.localeCompare(b.apellidos));
    const actual = Number(sel.value) || (citaEnAtencion ? datos.citas.find((c) => c.id === citaEnAtencion).paciente : lista[0]?.id);
    sel.innerHTML = lista.map((p) => `<option value="${p.id}">${esc(p.apellidos)}, ${esc(p.nombres)} — ${p.tipo} ${esc(p.documento)}</option>`).join("");
    if (actual) sel.value = actual;
    const p = paciente(Number(sel.value));
    if (!p) { $("#hist-cabecera").innerHTML = ""; $("#hist-linea").innerHTML = `<p class="vacio">No hay pacientes.</p>`; return; }
    const e = edad(p.nacimiento);
    $("#hist-cabecera").innerHTML = `<span class="avatar avatar-grande">${esc(p.nombres[0] + p.apellidos[0])}</span>
      <div><h3>${esc(nombrePaciente(p))}</h3><span class="sub">${p.tipo} ${esc(p.documento)}${e !== null ? " · " + e + " años" : ""} · ${esc(p.eps || "Sin EPS")}</span></div>`;
    const citas = datos.citas.filter((c) => c.paciente === p.id).sort((a, b) => ordenarCitas(b, a));
    $("#hist-linea").innerHTML = citas.length ? citas.map((c) => {
      const m = medico(c.medico), at = datos.atenciones.find((a) => a.cita === c.id);
      return `<div class="lt-item lt-${c.estado.toLowerCase()}">
        <div class="lt-cabecera"><strong>${capitalizar(fechaLarga(c.fecha))} ${deISO(c.fecha).getFullYear()} · ${hora12(c.inicio)}</strong>${etiquetaEstado(c.estado)}</div>
        <span class="sub">Dr(a). ${esc(m.nombre)} · ${esc(m.especialidad)} · Motivo: ${esc(c.motivo)}</span>
        ${at ? `<dl class="nota-clinica">
          <dt>Síntomas</dt><dd>${esc(at.sintomas)}</dd><dt>Diagnóstico</dt><dd><strong>${esc(at.diagnostico)}</strong></dd>
          <dt>Tratamiento</dt><dd>${esc(at.tratamiento)}</dd>${at.observaciones ? `<dt>Observaciones</dt><dd>${esc(at.observaciones)}</dd>` : ""}</dl>` : ""}
      </div>`;
    }).join("") : `<p class="vacio">El paciente no tiene citas registradas.</p>`;
  }
  function abrirAtencion(idCita) {
    const c = datos.citas.find((x) => x.id === idCita);
    if (!c || c.estado !== "Programada") return;
    if (c.fecha > hoyISO()) { avisar("La atención solo se registra desde el día de la cita.", "error"); return; }
    citaEnAtencion = idCita;
    $("#hist-paciente").value = "";
    ir("historial");
    $("#hist-paciente").value = c.paciente; pintarHistorial();
    const p = paciente(c.paciente);
    $("#atencion-cita").textContent = `${nombrePaciente(p)} · ${fechaCorta(c.fecha)} ${hora12(c.inicio)} · ${c.motivo}`;
    $("#form-atencion").classList.remove("hidden");
    mostrarError("#atencion-error", "");
    $("#at-sintomas").focus();
  }
  function cerrarAtencion() { citaEnAtencion = null; $("#form-atencion").reset(); $("#form-atencion").classList.add("hidden"); }
  function guardarAtencion(ev) {
    ev.preventDefault();
    const a = { sintomas: $("#at-sintomas").value.trim(), diagnostico: $("#at-diagnostico").value.trim(),
      tratamiento: $("#at-tratamiento").value.trim(), observaciones: $("#at-observaciones").value.trim() };
    const error = !a.sintomas ? "Describa los síntomas." : !a.diagnostico ? "Indique el diagnóstico." : !a.tratamiento ? "Indique el tratamiento." : null;
    mostrarError("#atencion-error", error || "");
    if (error) return;
    const c = datos.citas.find((x) => x.id === citaEnAtencion);
    a.id = siguienteId(datos.atenciones); a.cita = c.id; a.registro = new Date().toISOString();
    datos.atenciones.push(a); c.estado = "Atendida"; guardar();
    cerrarAtencion(); pintarHistorial();
    avisar("Atención registrada. La cita quedó como Atendida.");
  }

  // ------------------------------------------------------------------ médicos y consultorios
  function pintarMedicos() {
    $("#tabla-medicos").innerHTML = [...datos.medicos].sort((a, b) => a.especialidad.localeCompare(b.especialidad)).map((m) => {
      const c = consultorio(m.consultorio);
      return `<tr><td><strong>Dr(a). ${esc(m.nombre)}</strong></td><td>${esc(m.especialidad)}</td><td>${esc(m.licencia)}</td>
        <td>${esc(textoConsultorio(c))}</td><td>${esc(m.telefono)}</td></tr>`;
    }).join("");
    // "Ahora": en consulta si hay una cita programada en este momento (y no cancelada)
    const hoy = hoyISO(), ahora = new Date().getHours() * 60 + new Date().getMinutes();
    $("#tabla-consultorios").innerHTML = [...datos.consultorios].sort((a, b) => a.sede.localeCompare(b.sede) || a.numero.localeCompare(b.numero)).map((c) => {
      const m = datos.medicos.find((x) => x.consultorio === c.id);
      const ocupado = datos.citas.some((x) => x.consultorio === c.id && x.fecha === hoy && x.estado === "Programada" && aMin(x.inicio) <= ahora && aMin(x.fin) > ahora);
      return `<tr><td><strong>${esc(c.numero)}</strong></td><td>${c.piso}</td><td>${esc(c.sede)}</td>
        <td>${m ? "Dr(a). " + esc(m.nombre) : "—"}</td><td>${ocupado ? etiquetaEstado("Ocupado") : '<span class="estado estado-libre">Libre</span>'}</td></tr>`;
    }).join("");
  }

  // ------------------------------------------------------------------ eventos
  document.addEventListener("DOMContentLoaded", () => {
    cargar();
    $("#lista-cie10").innerHTML = CIE10.map((d) => `<option value="${esc(d)}"></option>`).join("");

    $("#form-login").addEventListener("submit", (ev) => {
      ev.preventDefault();
      const u = USUARIOS.find((x) => x.usuario === $("#login-usuario").value.trim().toLowerCase() && x.clave === $("#login-clave").value);
      if (!u) { mostrarError("#login-error", "Usuario o contraseña incorrectos."); return; }
      mostrarError("#login-error", "");
      iniciarSesion(u);
    });
    $$("[data-demo]").forEach((b) => b.addEventListener("click", () => {
      const u = USUARIOS.find((x) => x.usuario === b.dataset.demo);
      $("#login-usuario").value = u.usuario; $("#login-clave").value = u.clave;
    }));
    $("#btn-salir").addEventListener("click", cerrarSesion);
    $("#btn-menu").addEventListener("click", () => $("#menu-lateral").classList.toggle("abierto"));
    $$(".menu-item").forEach((b) => b.addEventListener("click", () => { cerrarAtencion(); ir(b.dataset.vista); }));

    document.addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-ir],[data-cancelar],[data-atender],[data-ver-historial],[data-agendar-paciente]");
      if (!t) return;
      if (t.dataset.ir) ir(t.dataset.ir);
      if (t.dataset.cancelar) cancelarCita(Number(t.dataset.cancelar));
      if (t.dataset.atender) abrirAtencion(Number(t.dataset.atender));
      if (t.dataset.verHistorial) { $("#hist-paciente").value = ""; cerrarAtencion(); ir("historial"); $("#hist-paciente").value = t.dataset.verHistorial; pintarHistorial(); }
      if (t.dataset.agendarPaciente) { $("#form-cita").dataset.paciente = t.dataset.agendarPaciente; ir("agendar"); }
    });

    ["#filtro-fecha", "#filtro-estado", "#filtro-medico"].forEach((s) => $(s).addEventListener("change", pintarCitas));
    $("#filtro-texto").addEventListener("input", pintarCitas);
    $("#btn-limpiar-filtros").addEventListener("click", () => { ["#filtro-fecha", "#filtro-estado", "#filtro-medico", "#filtro-texto"].forEach((s) => ($(s).value = "")); pintarCitas(); });
    $("#cita-medico").addEventListener("change", actualizarConsultorio);
    $("#form-cita").addEventListener("submit", guardarCita);
    $("#buscar-paciente").addEventListener("input", pintarPacientes);
    $("#form-paciente").addEventListener("submit", guardarPaciente);
    $("#hist-paciente").addEventListener("change", () => { cerrarAtencion(); pintarHistorial(); });
    $("#form-atencion").addEventListener("submit", guardarAtencion);
    $("#btn-cancelar-atencion").addEventListener("click", () => { cerrarAtencion(); pintarHistorial(); });
    $("#btn-restablecer").addEventListener("click", () => {
      if (!confirm("Se borrarán los cambios hechos en este navegador y se cargarán los datos de demostración. ¿Continuar?")) return;
      datos = datosIniciales(); guardar(); avisar("Datos de demostración restablecidos."); ir("panel");
    });

    // Si la pestaña se recarga con una sesión abierta, se conserva
    let guardada = null;
    try { guardada = sessionStorage.getItem(CLAVE_SESION); } catch (e) { /* nada */ }
    const u = USUARIOS.find((x) => x.usuario === guardada);
    if (u) iniciarSesion(u);
  });
})();
