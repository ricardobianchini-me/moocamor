// Fonte única do PIN dos professores/coordenação — usado em /professores/,
// /coordenacao/ e /plano/. Pra trocar o PIN: gerar o novo hash e atualizar
// aqui E a env var MOOCAMOR_PROFESSORES_PIN_HASH do backend (é o backend que
// valida de verdade quando a página chama a API; isso aqui só esconde a tela).
const PIN_PROFESSORES_HASH = "210c8b8d02f9f50584ea271549993fe7e2d6563339e8e63be230ef4279652dfe";

async function shaPinProfessores(pin) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("espacojovem:" + pin));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

async function pinProfessoresValido(pin) {
  return (await shaPinProfessores(pin)) === PIN_PROFESSORES_HASH;
}
