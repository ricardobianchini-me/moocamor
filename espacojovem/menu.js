// Menu no celular, compartilhado por todas as páginas do Espaço Jovem.
// Espera os elementos #botao-menu e #menu no HTML da página.
(function () {
  const botao = document.getElementById("botao-menu");
  const menu = document.getElementById("menu");
  if (!botao || !menu) return;
  botao.addEventListener("click", () => {
    const aberto = menu.classList.toggle("aberto");
    botao.setAttribute("aria-expanded", aberto);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { menu.classList.remove("aberto"); botao.setAttribute("aria-expanded", "false"); }
  });
})();
