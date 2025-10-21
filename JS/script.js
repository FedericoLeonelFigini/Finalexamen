//EXAMEN FINAL JAVASCRIPT Federico L. Figini

// ---------------------------
// Datos simulados
// ---------------------------
let usuarios = JSON.parse(localStorage.getItem("usuarios")) || [];
let usuarioActivo = JSON.parse(localStorage.getItem("usuarioActivo")) || null;

let servicios = [];


// Turnos disponibles globales (se podrían generar dinámicamente)
const horarios = ["10:00", "12:00", "14:00", "16:00", "18:00"];

const reservas = JSON.parse(localStorage.getItem("reservas")) || [];

// ---------------------------
// Carga remota de servicios (fetch a JSON)
// ---------------------------
async function cargarServicios() {
  try {
    const resp = await fetch("./data/servicios.json");
    if (!resp.ok) throw new Error("HTTP " + resp.status);
    servicios = await resp.json();
  } catch (err) {
    console.warn("No se pudo cargar servicios.json, usando valores por defecto.", err);
    servicios = [
      { id: 1, nombre: "Manicura" },
      { id: 2, nombre: "Pedicura" },
      { id: 3, nombre: "Maquillaje" },
      { id: 4, nombre: "Spa facial" },
      { id: 5, nombre: "Depilación" }
    ];
  }
}


// ---------------------------
// Render inicial (login o dashboard)
// ---------------------------
const app = document.getElementById("app");

document.addEventListener("DOMContentLoaded", async () => {
  app.innerHTML = `<h2>Cargando servicios...</h2>`;
  await cargarServicios();

  if (usuarioActivo) {
    mostrarDashboard();
  } else {
    mostrarLogin();
  }
});


// ---------------------------
// Función para mostrar login
// ---------------------------
function mostrarLogin() {
  app.innerHTML = `
    <h1>Iniciar Sesión</h1>
    <form id="loginForm">
      <input type="text" id="dni" placeholder="DNI" required>
      <input type="password" id="password" placeholder="Contraseña" required>
      <button type="submit" class="btn-primary">Ingresar</button>
    </form>
    <p style="margin-top:15px; text-align:center;">
      ¿No tenés cuenta? <span id="registrate" style="color:#ff7dae; cursor:pointer;">Registrate</span>
    </p>
  `;

  document.getElementById("loginForm").addEventListener("submit", loginUsuario);
  document.getElementById("registrate").addEventListener("click", mostrarRegistro);
}

// ---------------------------
// Función para mostrar registro
// ---------------------------
function mostrarRegistro() {
  app.innerHTML = `
    <h1>Registro</h1>
    <form id="registroForm">
      <input type="text" id="regDni" placeholder="DNI" required>
      <input type="text" id="regNombre" placeholder="Nombre" required>
      <input type="password" id="regPassword" placeholder="Contraseña" required>
      <button type="submit" class="btn-primary">Crear cuenta</button>
    </form>
    <p style="margin-top:15px; text-align:center;">
      ¿Ya tenés cuenta? <span id="volverLogin" style="color:#ff7dae; cursor:pointer;">Iniciar sesión</span>
    </p>
  `;

  document.getElementById("registroForm").addEventListener("submit", registrarUsuario);
  document.getElementById("volverLogin").addEventListener("click", mostrarLogin);
}

// ---------------------------
// Lógica de registro
// ---------------------------
function registrarUsuario(e) {
  e.preventDefault();

  const dni = document.getElementById("regDni").value.trim();
  const nombre = document.getElementById("regNombre").value.trim();
  const password = document.getElementById("regPassword").value.trim();

  const existe = usuarios.some(u => u.dni === dni);
  if (existe) {
    Swal.fire("Error", "El DNI ya está registrado.", "error");
    return;
  }

  const nuevoUsuario = { dni, nombre, password };
  usuarios.push(nuevoUsuario);
  localStorage.setItem("usuarios", JSON.stringify(usuarios));

  Swal.fire("Registro exitoso", "Ya podés iniciar sesión.", "success");

  mostrarLogin();
}

// ---------------------------
// Lógica de login
// ---------------------------
function loginUsuario(e) {
  e.preventDefault();

  const dni = document.getElementById("dni").value.trim();
  const password = document.getElementById("password").value.trim();

  const user = usuarios.find(u => u.dni === dni && u.password === password);

  if (user) {
    usuarioActivo = user;
    localStorage.setItem("usuarioActivo", JSON.stringify(usuarioActivo));
    mostrarDashboard();
  } else {
    Swal.fire("Error", "DNI o contraseña incorrectos.", "error");
  }
}

// ---------------------------
// Mostrar DASHBOARD
// ---------------------------
function mostrarDashboard() {
  app.innerHTML = `
    <h2>Hola, ${usuarioActivo.nombre}</h2>
    <button id="btnReservar" class="btn-primary">Reservar turno</button>
    <button id="btnMisReservas" class="btn-secondary">Mis reservas</button>
    <button id="btnCerrarSesion" class="btn-secondary">Cerrar sesión</button>
  `;

  document.getElementById("btnReservar").addEventListener("click", mostrarServicios);
  document.getElementById("btnMisReservas").addEventListener("click", mostrarMisReservas);
  document.getElementById("btnCerrarSesion").addEventListener("click", cerrarSesion);
}

// ---------------------------
// Mostrar servicios disponibles
// ---------------------------
function mostrarServicios() {
  let html = `
    <h2>Elegí un servicio</h2>
    <div class="servicios-list">
  `;

  servicios.forEach(serv => {
    html += `
      <div class="card">
        <span>${serv.nombre}</span>
        <button class="btn-primary" onclick="seleccionarServicio(${serv.id})">Elegir</button>
      </div>
    `;
  });

  html += `
    </div>
    <button class="btn-secondary" onclick="mostrarDashboard()">Volver</button>
  `;

  app.innerHTML = html;
}

// ---------------------------
// Seleccionar un servicio y mostrar horarios
// ---------------------------
function seleccionarServicio(servicioId) {
  const servicio = servicios.find(s => s.id === servicioId);

  let html = `
    <h2>${servicio.nombre} - Horarios disponibles</h2>
    <div class="turnos-list">
  `;

  horarios.forEach(hora => {
    const reservado = reservas.some(r =>
      r.servicioId === servicioId &&
      r.horario === hora &&
      r.dniUsuario === usuarioActivo.dni
    );

    if (!reservado) {
      html += `
        <div class="card">
          <span>${hora}</span>
          <button class="btn-primary" onclick="confirmarReserva(${servicioId}, '${hora}')">Reservar</button>
        </div>
      `;
    }
  });

  html += `
    </div>
    <button class="btn-secondary" onclick="mostrarServicios()">Volver</button>
  `;

  app.innerHTML = html;
}

// ---------------------------
// Confirmar reserva
// ---------------------------
function confirmarReserva(servicioId, horario) {
  const servicio = servicios.find(s => s.id === servicioId);

  Swal.fire({
    title: `Confirmar turno`,
    text: `${servicio.nombre} a las ${horario}`,
    icon: "question",
    showCancelButton: true,
    confirmButtonText: "Confirmar",
    cancelButtonText: "Cancelar"
  }).then(result => {
    if (result.isConfirmed) {
      const nuevaReserva = {
        dniUsuario: usuarioActivo.dni,
        servicioId,
        horario
      };

      reservas.push(nuevaReserva);
      localStorage.setItem("reservas", JSON.stringify(reservas));

      Swal.fire("¡Turno reservado!", "", "success");
      mostrarDashboard();
    }
  });
}

// ---------------------------
// Mostrar reservas del usuario
// ---------------------------
function mostrarMisReservas() {
  const misReservas = reservas.filter(r => r.dniUsuario === usuarioActivo.dni);

  if (misReservas.length === 0) {
    Swal.fire("No tenés reservas", "", "info");
    return;
  }

  let html = `
    <h2>Mis reservas</h2>
    <div class="reservas-list">
  `;

  misReservas.forEach((r, index) => {
    const servicio = servicios.find(s => s.id === r.servicioId);
    html += `
      <div class="card">
        <span>${servicio.nombre} - ${r.horario}</span>
        <button class="btn-secondary" onclick="cancelarReserva(${index})">Cancelar</button>
      </div>
    `;
  });

  html += `
    </div>
    <button class="btn-secondary" onclick="mostrarDashboard()">Volver</button>
  `;

  app.innerHTML = html;
}

// ---------------------------
// Cancelar reserva por índice
// ---------------------------
function cancelarReserva(indexReserva) {
  Swal.fire({
    title: "¿Cancelar esta reserva?",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Sí",
    cancelButtonText: "No"
  }).then(result => {
    if (result.isConfirmed) {
      reservas.splice(indexReserva, 1);
      localStorage.setItem("reservas", JSON.stringify(reservas));
      Swal.fire("Reserva cancelada", "", "success");
      mostrarMisReservas();
    }
  });
}

// ---------------------------
// Cerrar sesión
// ---------------------------
function cerrarSesion() {
  localStorage.removeItem("usuarioActivo");
  usuarioActivo = null;
  mostrarLogin();
}
