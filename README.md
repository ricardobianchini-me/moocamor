# MoocAmor — páginas da Fraternidade do Amor

Páginas estáticas (HTML puro, sem build), publicadas em dois lugares a cada push na `main`:

- https://moocamor.duckdns.org — VM-1 (OCI), `git pull` por cron a cada 5 minutos. É aqui que a escrita funciona.
- https://ricardobianchini-me.github.io/moocamor/ — GitHub Pages (só leitura: não tem a rota `/moocamor-api`).

**Espaço Jovem tem domínio próprio desde 2026-12-10:** https://espacojovem.fraternidadedoamor.org.br — mesma VM-1, mesmo conteúdo da pasta `espacojovem/` abaixo, só sem o prefixo `/espacojovem/` na URL (config em `nginx/vm1-apps/espacojovem` no repo `hlera-bot`). `moocamor.duckdns.org/espacojovem/...` continua funcionando em paralelo até ser desligado; use o domínio novo em qualquer link/mensagem nova.

## Como os dados funcionam

- **Leitura:** cada página lê direto do Firebase Realtime Database (`fraternidadedoamor-ef315`), só no próprio caminho.
- **Escrita:** nunca direto no Firebase. Tudo passa por `db-service.js` → `/moocamor-api` (serviço no `hlera_bot`, VM-1), que grava com a conta de serviço.
- **PIN administrativo:** validado no servidor (`MOOCAMOR_ADMIN_PIN` no `.env` da VM-1). Não fica no código das páginas.

| Página | Pasta | Caminho no Firebase |
|---|---|---|
| Escala da Barraca do Macarrão | `escala/` | `escalaMacarrao` |
| Arrecadação do Macarrão | `macarrao/` | `arrecadacaoMacarrao` |
| Pesquisa do Futuro | `pesquisa-futuro/` | `pesquisaMoocAmor` |
| Lições Aprendidas (Good, Bad & Ugly) | `licoesdamoocamor/` | `licoesMoocamor` |
| Estudo de Obras Espíritas | `LivrosEscolaMediuns/` | `livrosEspiritas` |
| Espaço Jovem: site da proposta | `espacojovem/` (estilo em `estilo.css`) | só lê a contagem de ideias |
| Espaço Jovem: painel de ideias | `espacojovem/ideias/` (`escoladejovens/` redireciona para cá) | `escolaJovens` (nome antigo mantido para não perder os dados) |
| Espaço Jovem: pré-cadastro | `espacojovem/pre-cadastro/` | escreve em `espacoJovemPreCadastro/interessados` (escrita pública, sem leitura pública); o link pro cadastro completo leva o identificador do registro (`?pre=<chave>`), pra coordenação casar as duas respostas |
| Espaço Jovem: matrícula completa | `espacojovem/cadastro/` | escreve em `espacoJovemCadastro/respostas` (escrita pública, sem leitura pública: tem dado sensível de saúde/alimentação da criança) |
| Espaço Jovem: área da família | `espacojovem/entrar/` | login por código de família (sem PIN); lê `espacoJovemFamilias` e mostra atividades, lembretes e presença do filho |
| Espaço Jovem: coordenação | `espacojovem/coordenacao/` (PIN dos professores) | consulta matrículas e pré-cadastros, cria famílias e gera código de acesso, lança atividades/lembretes e marca presença — tudo via `/moocamor-api` (hlera_bot); não lê o cadastro direto do Firebase |
| Espaço Jovem: plano de execução | `espacojovem/plano/` (PIN dos professores) | só documentação do andamento do projeto; nenhum dado no Firebase |
| Espaço Jovem: área dos professores | `espacojovem/professores/`; aulas em `professores/aulas.js` (o site lê os títulos daqui) | nenhum. O PIN só esconde a tela: o conteúdo é público no repositório |
| Espaço Jovem: enquete das famílias | `espacojovem/enquete/` | `espacoJovemEnquete/respostas` (escrita pública, **sem leitura pública**: não entra em `database.rules.json` porque tem nome e WhatsApp; respostas completas só pelo console do Firebase) |
| Espaço Jovem: resultados da enquete | `espacojovem/enquete/resultados/` (PIN dos professores; link na área dos professores) | lê `GET /moocamor-api/enquete/resumo` do hlera_bot, que confere o PIN no servidor e devolve só contagens e textos livres, nunca nome nem WhatsApp. A enquete em si (`espacojovem/enquete/`) é aberta, sem PIN |
| Espaço Jovem: apresentação à diretoria | `espacojovem/apresentacao/` (carrossel; ←/→, deslizar, `#N` abre o slide N, imprimir gera um PDF com um slide por página) | só lê a contagem de ideias; a trilha do ano vem de `professores/aulas.js` |

## Configuração versionada

| Arquivo | O que controla | Como entra em vigor |
|---|---|---|
| `config/caminhos-publicos.json` | Caminhos que aceitam escrita **sem PIN** (formulários abertos ao público) | Sozinho: o serviço relê o arquivo depois do `git pull` da VM (até 5 min) |
| `firebase/database.rules.json` | Quem pode **ler** cada caminho direto do Firebase | Manual: colar no console do Firebase → Realtime Database → Regras → Publicar |

## Criar uma página nova que grava dados

1. Crie a pasta com o `index.html`. Inclua `<script src="../db-service.js"></script>` e use
   `const rootRef = SvcRef.wrap(db.ref("meuCaminho"), "meuCaminho");`. Para o PIN, use `SvcAuth.verify(pin)`.
2. Em `firebase/database.rules.json`, acrescente `"meuCaminho": { ".read": true }` e publique as regras no console.
   Sem isso a página não carrega os dados.
3. Se o público (sem PIN) precisa enviar algo, acrescente o prefixo em `config/caminhos-publicos.json`,
   sempre no nível da coleção (`meuCaminho/respostas/`), nunca a raiz da página.
4. Acrescente a linha na tabela acima, faça commit e push na `main`.
5. Depois de até 5 minutos, teste em moocamor.duckdns.org: envie um registro de teste e apague com o PIN.
