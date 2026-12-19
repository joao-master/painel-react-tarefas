# Painel de Tarefas em React

Página em React (com Vite) que mostra uma lista de tarefas
consumindo uma API REST: criar, concluir, reabrir, apagar, buscar e
filtrar por situação.

![Painel de Tarefas em React](preview.png)

Fiz esse projeto para aprender React na prática. Ele foi feito para
trabalhar junto com a minha API de Tarefas em C# (ASP.NET Core com
SQLite), que está em outro repositório meu no GitHub. Testei os dois
rodando juntos na minha máquina: o painel cria, conclui e apaga as
tarefas direto na API, e elas ficam salvas no banco SQLite dela.

## Rodando o painel junto com a API em C#

Precisa do Node instalado (para o painel) e do .NET SDK 8 (para a
API). São dois terminais, um para cada projeto.

**Terminal 1 — sobe a API** (na pasta da API de Tarefas em C#):

```bash
dotnet run
```

A API sobe em `http://localhost:5012`. Deixe esse terminal aberto.

**Terminal 2 — sobe o painel** (nesta pasta):

```bash
npm install
cp .env.example .env
npm run dev
```

O `cp` cria o arquivo `.env` apontando para a API
(`VITE_API_URL=http://localhost:5012`). Depois abra o endereço que
o Vite mostrar no terminal, normalmente `http://localhost:5173`.

Se estiver tudo certo, o painel abre **sem** o aviso amarelo de
"Modo local" e a lista vem da API. Criando uma tarefa no painel,
ela aparece também em `http://localhost:5012/tarefas` e continua lá
se você parar e subir a API de novo, porque fica salva no SQLite.

Atenção a dois detalhes:

- Se criar ou mudar o `.env` com o painel já rodando, pare o
  `npm run dev` (Ctrl+C) e suba de novo. O Vite só lê o `.env` na
  subida.
- A API já libera o CORS para o painel em `localhost:5173`. Sem
  isso o navegador bloquearia as chamadas, porque painel e API
  estão em portas diferentes.

## Rodando só o painel (modo local)

Sem a API, o painel também funciona:

```bash
npm install
npm run dev
```

Se a API não estiver configurada (sem `.env`) ou não responder, o
painel guarda as tarefas no `localStorage` do navegador e mostra um
aviso na tela dizendo que está em modo local. Assim dá para testar
a página sozinha. Quando a API sobe e o `.env` está criado, ele
passa a usar a API.

## Gerando a versão final

```bash
npm run build
```

Isso gera a pasta `dist` com os arquivos prontos para publicar.
Para conferir essa versão na máquina: `npm run preview` (sobe em
`http://localhost:4173`, que a API também libera no CORS).

## Rotas que o painel espera da API

- `GET /tarefas` — lista
- `POST /tarefas` — cria (`{ "titulo": "...", "descricao": "..." }`)
- `PUT /tarefas/:id` — atualiza (é o que conclui e reabre a tarefa)
- `DELETE /tarefas/:id` — apaga

## O que tem na tela

- Formulário para adicionar tarefa (título e descrição).
- Busca por texto.
- Filtro: todas, em aberto, concluídas.
- Caixa para marcar como concluída e botão para apagar.
- Contador de tarefas em aberto.
- Estados de carregando e de erro tratados.
- Aviso na tela quando está em modo local, sem a API.

## Como o código está organizado

- `src/App.jsx` — a tela e os estados (lista, busca, filtro, formulário).
- `src/api.js` — a conversa com a API e a reserva no navegador. Separado da tela para ficar fácil de ler.
- `src/estilos.css` — o visual, CSS puro, sem biblioteca.
- `src/main.jsx` — ponto de entrada que monta o React na página.
- `.env.example` — exemplo de configuração com o endereço da API.

## Próximos passos que quero fazer

- Editar o título de uma tarefa que já existe.
- Publicar a página no GitHub Pages.
