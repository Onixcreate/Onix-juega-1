// =======================
// CONFIG
// =======================
const OWNER_NAME = "onix";
const OWNER_PASSWORD = "bot";
const ADMIN_CODE = "8075";

let currentUser = null;

// =======================
// BASE DE DATOS
// =======================
let db = JSON.parse(localStorage.getItem("onix.juegos_db")) || {
  users: {},
  globalChat: [],
  messages: [],
  quizzes: [],
  supportMail: "soporte@gmail.com",
  ideasMail: "ideas@gmail.com",
  upcoming: [
    {
      title: "Juego Misterioso 1",
      image: "https://via.placeholder.com/400x200"
    },
    {
      title: "Juego Misterioso 2",
      image: "https://via.placeholder.com/400x200"
    }
  ]
};

// =======================
// CREAR OWNER SI NO EXISTE
// =======================
if (!db.users[OWNER_NAME]) {
  db.users[OWNER_NAME] = {
    username: OWNER_NAME,
    password: OWNER_PASSWORD,
    role: "owner",
    coins: 999999,
    gamesPlayed: 70,
    vipUntil: Infinity,
    createdAt: Date.now(),
    sanctions: 0,
    sanctionHistory: [],
    banned: false,
    mutedUntil: 0
  };

  saveDB();
}

// =======================
// GUARDAR DB
// =======================
function saveDB() {
  localStorage.setItem(
    "onix.juegos_db",
    JSON.stringify(db)
  );
}

// =======================
// MENU
// =======================
function toggleMenu() {
  document
    .getElementById("sidebar")
    .classList.toggle("open");
}

function showSection(id) {
  document.querySelectorAll(".section").forEach(section => {
    section.classList.remove("active");
  });

  document.getElementById(id).classList.add("active");

  if (id === "profile") {
    renderProfile();
  }
}

// =======================
// LOGIN / REGISTRO
// =======================
function login() {
  let username = document
    .getElementById("username")
    .value
    .trim()
    .toLowerCase();

  let password = document
    .getElementById("password")
    .value
    .trim();

  let remember = document
    .getElementById("rememberMe")
    .checked;

  if (!username || !password) {
    alert("Completa los campos");
    return;
  }

  const reserved = [
    "admin",
    "owner",
    "moderador",
    "helper"
  ];

  if (
    reserved.includes(username)
  ) {
    alert("Nombre reservado");
    return;
  }

  // Registrar
  if (!db.users[username]) {
    db.users[username] = {
      username,
      password,
      role: "user",
      coins: 0,
      gamesPlayed: 0,
      vipUntil: 0,
      createdAt: Date.now(),
      sanctions: 0,
      sanctionHistory: [],
      banned: false,
      mutedUntil: 0
    };
  }

  let user = db.users[username];

  if (user.banned) {
    alert("Tu cuenta está baneada");
    return;
  }

  if (user.password !== password) {
    alert("Contraseña incorrecta");
    return;
  }

  currentUser = user;

  if (remember) {
    localStorage.setItem(
      "rememberedUser",
      username
    );
  }

  saveDB();
  afterLogin();
}

function afterLogin() {
  document.getElementById(
    "welcomeText"
  ).innerText =
    "Bienvenido " + currentUser.username;

  updateCoins();
  updateVIP();
  renderChat();
  renderMessages();
  renderUpcoming();

  showSection("home");
}

// =======================
// RECORDAR SESION
// =======================
window.onload = function () {
  let remembered =
    localStorage.getItem("rememberedUser");

  if (
    remembered &&
    db.users[remembered]
  ) {
    currentUser = db.users[remembered];
    afterLogin();
  }
};

// =======================
// CAMBIAR CUENTA
// =======================
function changeAccount() {
  currentUser = null;
  localStorage.removeItem("rememberedUser");

  document
    .querySelectorAll(".section")
    .forEach(section =>
      section.classList.remove("active")
    );

  document
    .getElementById("loginSection")
    .classList.add("active");
}

// =======================
// MONEDAS
// =======================
function updateCoins() {
  document.getElementById(
    "coinsDisplay"
  ).innerText =
    "🪙 " + currentUser.coins;
}

function rewardCoins() {
  let reward =
    Math.floor(Math.random() * 5) + 1;

  currentUser.coins += reward;
  currentUser.gamesPlayed++;

  saveDB();
  updateCoins();

  alert("Ganaste " + reward + " monedas");
}

// =======================
// VIP
// =======================
function updateVIP() {
  let vipText =
    document.getElementById("vipStatus");

  if (
    currentUser &&
    Date.now() < currentUser.vipUntil
  ) {
    let days = Math.ceil(
      (currentUser.vipUntil - Date.now()) /
      86400000
    );

    vipText.innerText =
      "VIP Activo (" + days + " días)";
  } else {
    vipText.innerText = "No VIP";
  }
}

function buyVIP() {
  if (!currentUser) return;

  if (currentUser.coins < 50) {
    alert("Necesitas 50 monedas");
    return;
  }

  currentUser.coins -= 50;
  currentUser.vipUntil =
    Date.now() + 30 * 86400000;

  saveDB();
  updateVIP();
  updateCoins();
  alert("VIP comprado");
}

// =======================
// PROXIMOS JUEGOS
// =======================
function renderUpcoming() {
  document.getElementById(
    "soonTitle1"
  ).innerText =
    db.upcoming[0].title;

  document.getElementById(
    "soonImg1"
  ).src =
    db.upcoming[0].image;

  document.getElementById(
    "soonTitle2"
  ).innerText =
    db.upcoming[1].title;

  document.getElementById(
    "soonImg2"
  ).src =
    db.upcoming[1].image;
}

// =======================
// PLACEHOLDERS
// =======================
function startQuiz() {
  showSection("quiz");
}

function comingSoon() {
  alert("Próximamente");
}
// =======================
// CHAT GLOBAL NUEVO
// =======================
function sendChat() {
  if (!currentUser) return;

  if (Date.now() < currentUser.mutedUntil) {
    alert("Estás silenciado temporalmente");
    return;
  }

  let input = document.getElementById("chatInput");
  let text = input.value.trim();

  if (!text) return;
// =======================
// CHAT GLOBAL NUEVO
// =======================

if (!db.globalChat) {
  db.globalChat = [];
}

function sendChat() {
  if (!currentUser) {
    alert("Inicia sesión");
    return;
  }

  if (Date.now() < (currentUser.mutedUntil || 0)) {
    alert("Estás silenciado");
    return;
  }

  let input = document.getElementById("chatInput");

  if (!input) {
    alert("No existe chatInput");
    return;
  }

  let text = input.value.trim();

  if (text === "") return;

  let messageData = {
    username: currentUser.username,
    role: currentUser.role || "user",
    vip: Date.now() < (currentUser.vipUntil || 0),
    message: text,
    time: Date.now(),
    system: false
  };

  db.globalChat.push(messageData);

  saveDB();
  input.value = "";

  renderChat();
}

function renderChat() {
  let box = document.getElementById("chatMessages");

  if (!box) {
    console.log("chatMessages no existe");
    return;
  }

  box.innerHTML = "";

  db.globalChat.forEach(msg => {
    let div = document.createElement("div");
    div.className = "msg";

    if (msg.system) {
      div.style.color = "red";
      div.style.fontWeight = "bold";
      div.innerText = msg.message;
      box.appendChild(div);
      return;
    }

    let badge = "🙂";

    if (msg.role === "owner") badge = "👑";
    else if (msg.role === "moderator") badge = "🛡";
    else if (msg.role === "helper") badge = "🔧";
    else if (msg.vip) badge = "⭐";

    let date = new Date(msg.time);

    let hour =
      date.getHours().toString().padStart(2, "0") +
      ":" +
      date.getMinutes().toString().padStart(2, "0");

    div.innerHTML = `
      <div style="display:flex;justify-content:space-between;">
        <b>${badge} ${msg.username}</b>
        <small>${hour}</small>
      </div>
      <div>${msg.message}</div>
    `;

    box.appendChild(div);
  });

  box.scrollTop = box.scrollHeight;
}

function addSystemMessage(text) {
  db.globalChat.push({
    system: true,
    message: text,
    time: Date.now()
  });

  saveDB();
  renderChat();
}
  db.globalChat.push({
    username: currentUser.username,
    role: currentUser.role,
    vip: Date.now() < currentUser.vipUntil,
    message: text,
    time: Date.now()
  });

  input.value = "";

  saveDB();
  renderChat();
}

function renderChat() {
  let box = document.getElementById("chatMessages");
  if (!box) return;

  box.innerHTML = "";

  db.globalChat.forEach(msg => {
    let div = document.createElement("div");
    div.className = "msg";

    let badge = "🙂";

    if (msg.role === "owner") badge = "👑";
    else if (msg.role === "moderator") badge = "🛡";
    else if (msg.role === "helper") badge = "🔧";
    else if (msg.vip) badge = "⭐";

    div.innerText =
      badge + " " +
      msg.username +
      ": " +
      msg.message;

    box.appendChild(div);
  });

  box.scrollTop = box.scrollHeight;
}

// =======================
// MENSAJES ANONIMOS
// =======================
function sendAnon() {
  if (!currentUser) return;

  let target = document
    .getElementById("targetUser")
    .value
    .trim()
    .toLowerCase();

  let msg = document
    .getElementById("anonMessage")
    .value
    .trim();

  if (!target || !msg) {
    alert("Completa todo");
    return;
  }

  if (!db.users[target]) {
    alert("Usuario no existe");
    return;
  }

  let badWords = [
    "idiota",
    "mierda",
    "estupido"
    "puto
    "gay"
    "mmg"
    "culo"
  ];

  let flagged = badWords.some(word =>
    msg.toLowerCase().includes(word)
  );

  db.messages.push({
    to: target,
    text: msg,
    flagged: flagged
  });

  document.getElementById("targetUser").value = "";
  document.getElementById("anonMessage").value = "";

  saveDB();
  alert("Mensaje enviado");
}

function renderMessages() {
  let box = document.getElementById("messages");
  if (!box || !currentUser) return;

  box.innerHTML = "";

  db.messages.forEach(msg => {
    if (msg.to !== currentUser.username) return;

    if (
      msg.flagged &&
      currentUser.role !== "owner"
    ) return;

    let div = document.createElement("div");
    div.className = "msg";
    div.innerText = "📩 " + msg.text;

    box.appendChild(div);
  });
}

// =======================
// PERFIL
// =======================
function renderProfile() {
  if (!currentUser) return;

  let box =
    document.getElementById("profileData");

  let created =
    new Date(
      currentUser.createdAt
    ).toLocaleString("es-DO");

  let vip =
    Date.now() < currentUser.vipUntil
      ? "Sí"
      : "No";

  box.innerHTML = `
    <p><b>Nombre:</b> ${currentUser.username}</p>
    <p><b>Creado:</b> ${created}</p>
    <p><b>Monedas:</b> ${currentUser.coins}</p>
    <p><b>Partidas:</b> ${currentUser.gamesPlayed}</p>
    <p><b>VIP:</b> ${vip}</p>
    <p><b>Sanciones:</b> ${currentUser.sanctions}</p>
  `;
}

// =======================
// SOPORTE / IDEAS
// =======================
function renderMails() {
  document.getElementById(
    "supportMail"
  ).innerText = db.supportMail;

  document.getElementById(
    "ideasMail"
  ).innerText = db.ideasMail;
}

renderMails();

// =======================
// QUIZ BASE
// =======================
function submitQuiz() {
  let score =
    Math.floor(Math.random() * 11);

  document.getElementById(
    "quizResult"
  ).innerText =
    score + "/10";

  rewardCoins();
}
// =======================
// ACCESO PANEL ADMIN
// =======================
function adminAccess() {
  if (!currentUser) return;

  let code = prompt("Código admin");

  if (code !== ADMIN_CODE) {
    alert("Código incorrecto");
    return;
  }

  if (
    currentUser.role !== "owner" &&
    currentUser.role !== "moderator" &&
    currentUser.role !== "helper"
  ) {
    alert("No eres admin");
    return;
  }

  showSection("admin");
}

// =======================
// UTILIDAD CHAT SISTEMA
// =======================
function addSystemMessage(text) {
  db.globalChat.push({
    system: true,
    message: text,
    time: Date.now()
  });

  saveDB();
  renderChat();
}

// Sobrescribe renderChat para soportar mensajes rojos
const oldRenderChat = renderChat;

renderChat = function () {
  let box = document.getElementById("chatMessages");
  if (!box) return;

  box.innerHTML = "";

  db.globalChat.forEach(msg => {
    let div = document.createElement("div");
    div.className = "msg";

    if (msg.system) {
      div.style.color = "red";
      div.style.fontWeight = "bold";
      div.innerText = msg.message;
      box.appendChild(div);
      return;
    }

    let badge = "🙂";

    if (msg.role === "owner") badge = "👑";
    else if (msg.role === "moderator") badge = "🛡";
    else if (msg.role === "helper") badge = "🔧";
    else if (msg.vip) badge = "⭐";

    div.innerText =
      badge + " " + msg.username + ": " + msg.message;

    box.appendChild(div);
  });

  box.scrollTop = box.scrollHeight;
};

// =======================
// DAR AYUDANTE
// =======================
function adminGiveHelper() {
  if (currentUser.role !== "owner") return;

  let user = prompt("Usuario");

  if (!db.users[user]) {
    alert("No existe");
    return;
  }

  db.users[user].role = "helper";
  saveDB();

  addSystemMessage(
    "🔴 Onix dio ayudante a " + user
  );
}

// =======================
// DAR MODERADOR
// =======================
function adminGiveMod() {
  if (currentUser.role !== "owner") return;

  let user = prompt("Usuario");

  if (!db.users[user]) {
    alert("No existe");
    return;
  }

  db.users[user].role = "moderator";
  saveDB();

  addSystemMessage(
    "🔴 Onix dio moderador a " + user
  );
}

// =======================
// REGALAR MONEDAS
// =======================
function adminGiftCoins() {
  if (currentUser.role !== "owner") return;

  let user = prompt("Usuario");
  let amount = Number(prompt("Cantidad"));

  if (!db.users[user]) {
    alert("No existe");
    return;
  }

  db.users[user].coins += amount;
  saveDB();

  let date = new Date().toLocaleDateString("es-DO");

  addSystemMessage(
    '🔴 Onix regaló "' +
    amount +
    '" monedas a ' +
    user +
    " " +
    date
  );
}

// =======================
// DAR VIP
// =======================
function adminGiveVIP() {
  if (currentUser.role !== "owner") return;

  let user = prompt("Usuario");

  if (!db.users[user]) return;

  db.users[user].vipUntil =
    Date.now() + 30 * 86400000;

  saveDB();

  addSystemMessage(
    "🔴 Onix dio VIP a " + user
  );
}

// =======================
// BAN / SANCION
// =======================
function adminBan() {
  if (
    currentUser.role !== "owner" &&
    currentUser.role !== "moderator"
  ) return;

  let user = prompt("Usuario");
  let reason = prompt("Razón");
  let days = prompt(
    "Días de ban (0=permanente)"
  );

  if (!db.users[user]) {
    alert("No existe");
    return;
  }

  let target = db.users[user];

  target.sanctions++;
  target.sanctionHistory.push({
    reason,
    date: Date.now()
  });

  if (days == 0) {
    target.banned = true;
  } else {
    target.banUntil =
      Date.now() + Number(days) * 86400000;
  }

  saveDB();

  let date =
    new Date().toLocaleDateString("es-DO");

  addSystemMessage(
    "🔴 Onix baneó a " +
    user +
    ". Razón: " +
    reason +
    ". " +
    date
  );
}

// =======================
// VER PERFIL DE USUARIO
// =======================
function adminViewUser() {
  if (
    currentUser.role !== "owner" &&
    currentUser.role !== "moderator"
  ) return;

  let user = prompt("Usuario");

  if (!db.users[user]) {
    alert("No existe");
    return;
  }

  let target = db.users[user];

  let created =
    new Date(
      target.createdAt
    ).toLocaleString("es-DO");

  alert(
    "Usuario: " + target.username +
    "\nRol: " + target.role +
    "\nMonedas: " + target.coins +
    "\nPartidas: " + target.gamesPlayed +
    "\nSanciones: " + target.sanctions +
    "\nCreado: " + created
  );
}

// =======================
// EDITAR SOPORTE
// =======================
function adminEditSupport() {
  if (currentUser.role !== "owner") return;

  let mail = prompt("Nuevo correo soporte");

  db.supportMail = mail;
  saveDB();
  renderMails();
}

// =======================
// EDITAR IDEAS
// =======================
function adminEditIdeas() {
  if (currentUser.role !== "owner") return;

  let mail = prompt("Nuevo correo ideas");

  db.ideasMail = mail;
  saveDB();
  renderMails();
}

// =======================
// EDITAR PROXIMOS JUEGOS
// =======================
function adminEditUpcoming() {
  if (currentUser.role !== "owner") return;

  let slot = Number(prompt("Slot 1 o 2")) - 1;
  let title = prompt("Nuevo título");
  let image = prompt("URL imagen");

  db.upcoming[slot] = {
    title,
    image
  };

  saveDB();
  renderUpcoming();
}

// =======================
// MENSAJES INAPROPIADOS
// =======================
function viewFlaggedMessages() {
  if (currentUser.role !== "owner") return;

  let flagged = db.messages.filter(
    m => m.flagged
  );

  let text = flagged
    .map(m => "Para " + m.to + ": " + m.text)
    .join("\n\n");

  alert(text || "No hay mensajes");
}
// =======================
// FIX LOGIN BAN TEMPORAL
// =======================
const oldLogin = login;

login = function () {
  oldLogin();

  if (!currentUser) return;

  if (currentUser.banUntil) {
    if (Date.now() < currentUser.banUntil) {
      let days = Math.ceil(
        (currentUser.banUntil - Date.now()) / 86400000
      );

      alert("Baneado por " + days + " días");
      currentUser = null;
      changeAccount();
      return;
    } else {
      currentUser.banUntil = 0;
      saveDB();
    }
  }
};

// =======================
// QUIZ REAL
// =======================
let currentQuiz = [
  {
    q: "¿Cuál es mi color favorito?",
    correct: "Azul",
    options: ["Azul", "Rojo", "Verde", "Negro"]
  },
  {
    q: "¿Qué prefiero?",
    correct: "Videojuegos",
    options: ["Dormir", "Videojuegos", "Leer", "Comer"]
  },
  {
    q: "¿Qué me gusta más?",
    correct: "Pizza",
    options: ["Pizza", "Arroz", "Pasta", "Pan"]
  }
];

function startQuiz() {
  showSection("quiz");

  let box = document.getElementById("quizContainer");
  box.innerHTML = "";

  currentQuiz.forEach((question, index) => {
    let html = `<div class="msg">
      <p>${question.q}</p>`;

    question.options.forEach(option => {
      html += `
      <label>
      <input type="radio" name="q${index}" value="${option}">
      ${option}
      </label>`;
    });

    html += `</div>`;
    box.innerHTML += html;
  });
}

function submitQuiz() {
  let score = 0;

  currentQuiz.forEach((question, index) => {
    let selected = document.querySelector(
      `input[name="q${index}"]:checked`
    );

    if (selected && selected.value === question.correct) {
      score++;
    }
  });

  let finalScore = Math.floor((score / currentQuiz.length) * 10);

  document.getElementById("quizResult").innerHTML =
    "Puntuación: " + finalScore + "/10";

  rewardCoins();
}

// =======================
// LINK QUIZ
// =======================
function generateQuizLink() {
  let id = Math.random().toString(36).slice(2, 10);

  return "https://vladifun.com/quiz/" + id;
}

// =======================
// WHATSAPP SHARE
// =======================
function shareQuizWhatsApp() {
  let link = generateQuizLink();

  window.open(
    "https://wa.me/?text=" +
    encodeURIComponent(
      "Te invito a mi quiz: " + link
    )
  );
}

// =======================
// DESBAN
// =======================
function adminUnban() {
  if (currentUser.role !== "owner") return;

  let user = prompt("Usuario");

  if (!db.users[user]) return;

  db.users[user].banned = false;
  db.users[user].banUntil = 0;

  saveDB();

  addSystemMessage(
    "🔴 Onix desbaneó a " + user
  );
}

// =======================
// MUTE
// =======================
function adminMute() {
  if (
    currentUser.role !== "owner" &&
    currentUser.role !== "moderator"
  ) return;

  let user = prompt("Usuario");
  let hours = Number(prompt("Horas"));

  if (!db.users[user]) return;

  db.users[user].mutedUntil =
    Date.now() + hours * 3600000;

  db.users[user].sanctions++;

  db.users[user].sanctionHistory.push({
    reason: "Mute",
    date: Date.now()
  });

  saveDB();

  addSystemMessage(
    "🔴 Onix silenció a " +
    user +
    " por " +
    hours +
    "h"
  );
}

// =======================
// ELIMINAR MENSAJES INAPROPIADOS
// =======================
function deleteFlaggedMessage(index) {
  if (currentUser.role !== "owner") return;

  db.messages.splice(index, 1);
  saveDB();
}

function viewFlaggedMessages() {
  if (currentUser.role !== "owner") return;

  let flagged = db.messages
    .map((m, i) => ({...m, index: i}))
    .filter(m => m.flagged);

  if (!flagged.length) {
    alert("No hay mensajes");
    return;
  }

  let text = "";

  flagged.forEach(msg => {
    text +=
      "[" + msg.index + "] Para " +
      msg.to +
      ": " +
      msg.text +
      "\n\n";
  });

  let selected = prompt(
    text + "\nEscribe ID para eliminar"
  );

  if (selected !== null && selected !== "") {
    deleteFlaggedMessage(Number(selected));
  }
}

// =======================
// AUTO REFRESH UI
// =======================
setInterval(() => {
  if (currentUser) {
    renderChat();
    renderMessages();
    updateVIP();
    updateCoins();
  }
}, 2000);
