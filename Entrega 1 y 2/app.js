document.addEventListener("DOMContentLoaded", () => {
  const vistaLogin = document.getElementById("vista-login");
  const appShell = document.getElementById("app-shell");
  const formLogin = document.getElementById("form-login");
  const btnCerrarSesion = document.getElementById("btn-cerrar-sesion");

  const navItems = document.querySelectorAll(".nav-item");
  const sections = document.querySelectorAll(".view-section");
  const tituloVista = document.getElementById("titulo-vista");

  const titulosPorSeccion = {
    "panel": "Panel principal",
    "pacientes": "Pacientes",
    "registrar-paciente": "Registrar paciente",
    "agendar-cita": "Agendar cita",
    "lista-citas": "Lista de citas",
    "historial": "Historial de atención",
    "medicos": "Médicos y consultorios",
    "video-demo": "Video demostración"
  };

  function navegarA(targetId) {
    sections.forEach(sec => {
      sec.classList.toggle("active", sec.id === targetId);
    });

    navItems.forEach(btn => {
      btn.classList.toggle("active", btn.dataset.target === targetId);
    });

    if (titulosPorSeccion[targetId]) {
      tituloVista.textContent = titulosPorSeccion[targetId];
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Login y cierre de sesión
  formLogin.addEventListener("submit", (e) => {
    e.preventDefault();
    vistaLogin.classList.add("hidden");
    appShell.classList.remove("hidden");
    navegarA("panel");
  });

  btnCerrarSesion.addEventListener("click", () => {
    appShell.classList.add("hidden");
    vistaLogin.classList.remove("hidden");
  });

  // Navegación del menú lateral
  navItems.forEach(btn => {
    btn.addEventListener("click", () => {
      navegarA(btn.dataset.target);
    });
  });

  // Botones de salto rápido entre secciones
  document.addEventListener("click", (e) => {
    const jumpBtn = e.target.closest("[data-jump]");
    if (jumpBtn) {
      const destino = jumpBtn.dataset.jump;
      navegarA(destino);
    }
  });

  // Actualizar contadores KPI según filas en la tabla de citas
  function actualizarKPIs() {
    const filas = document.querySelectorAll("#tabla-citas tr");
    let prog = 0;
    let aten = 0;
    let canc = 0;

    filas.forEach(fila => {
      const estado = fila.dataset.estado;
      if (estado === "PROGRAMADA") prog++;
      if (estado === "ATENDIDA") aten++;
      if (estado === "CANCELADA") canc++;
    });

    document.getElementById("kpi-programadas").textContent = prog;
    document.getElementById("kpi-atendidas").textContent = aten;
    document.getElementById("kpi-canceladas").textContent = canc;
  }

  // Registrar nuevo paciente
  const formPaciente = document.getElementById("form-paciente");
  const tablaPacientes = document.getElementById("tabla-pacientes");

  formPaciente.addEventListener("submit", (e) => {
    e.preventDefault();
    const doc = document.getElementById("pac-doc").value.trim();
    const nombre = document.getElementById("pac-nombre").value.trim();
    const tel = document.getElementById("pac-tel").value.trim();
    const eps = document.getElementById("pac-eps").value;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${doc}</td>
      <td>${nombre}</td>
      <td>${tel}</td>
      <td>${eps}</td>
      <td><button class="btn btn-sm btn-outline" data-jump="historial">Ver historial</button></td>
    `;
    tablaPacientes.prepend(tr);
    formPaciente.reset();
    navegarA("pacientes");
  });

  // Agendar nueva cita
  const formCita = document.getElementById("form-cita");
  const tablaCitas = document.getElementById("tabla-citas");

  formCita.addEventListener("submit", (e) => {
    e.preventDefault();
    const paciente = document.getElementById("cita-paciente").value.trim();
    const medico = document.getElementById("cita-medico").value;
    const consultorio = document.getElementById("cita-consultorio").value;
    const hora = document.getElementById("cita-hora").value;

    const tr = document.createElement("tr");
    tr.dataset.estado = "PROGRAMADA";
    tr.innerHTML = `
      <td>${hora}</td>
      <td>${paciente}</td>
      <td>${medico}</td>
      <td>${consultorio}</td>
      <td><span class="badge badge-blue">PROGRAMADA</span></td>
      <td><button class="btn btn-sm btn-outline" data-jump="historial">Historial</button></td>
    `;
    tablaCitas.prepend(tr);
    actualizarKPIs();
    formCita.reset();
    document.getElementById("cita-hora").value = "14:30";
    navegarA("lista-citas");
  });

  // Filtro por estado en Lista de citas
  const filtroEstado = document.getElementById("filtro-estado");
  filtroEstado.addEventListener("change", () => {
    const seleccion = filtroEstado.value;
    const filas = document.querySelectorAll("#tabla-citas tr");

    filas.forEach(fila => {
      if (seleccion === "TODOS" || fila.dataset.estado === seleccion) {
        fila.style.display = "";
      } else {
        fila.style.display = "none";
      }
    });
  });

  actualizarKPIs();
});