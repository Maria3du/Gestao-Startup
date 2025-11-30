// Recuperar dados enviados via URL
const params = new URLSearchParams(window.location.search);

const nome = params.get("nome");
const materiais = params.get("materiais");
const horario = params.get("horario");
const lat = params.get("lat");
const lon = params.get("lon");

// Simular doações
const meta = 1000;
const atual = Math.floor(Math.random() * meta);
const progresso = (atual / meta) * 100;

document.getElementById("nome").innerText = nome;
document.getElementById("materiais").innerText = materiais;
document.getElementById("horario").innerText = horario;

document.getElementById("progressoDoacao").style.width = progresso + "%";
document.getElementById("textoDoacao").innerText = `R$ ${atual} / R$ ${meta}`;

document.getElementById("descricao").innerText =
  "Esta ONG trabalha com reciclagem e cuidado ambiental na região. Ela colabora com o desenvolvimento sustentável e a redução de resíduos.";

// Botão rota
document.getElementById("btnRota").addEventListener("click", () => {
  window.open(`https://www.google.com/maps?q=${lat},${lon}`, "_blank");
});
