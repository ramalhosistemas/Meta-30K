# Desafio R$ 30.000 em 12 meses — Aplicação Node.js

Tabela com 250 quadradinhos numerados de 1 a 250. Cada número é o valor
do depósito (3 = R$ 3, 150 = R$ 150). Toque num quadradinho para marcar
o depósito como feito. As marcações são salvas **no servidor**
(`data/marks.json`), por isso qualquer aparelho que abrir o site vê as
mesmas marcações.

> A soma de 1 a 250 dá **R$ 31.375** (média de R$ 2.614,58/mês sozinho).
> O título do vídeo fala R$ 30.000, mas a tabela completa passa um pouco.

## Rodar no seu computador

```bash
node server.js
```

Abra http://localhost:3000 — não precisa instalar nada, não há dependências.

## Subir para o GitHub

```bash
git init
git add .
git commit -m "Desafio R$ 30 mil"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/desafio-30-mil.git
git push -u origin main
```

## Colocar online (o GitHub sozinho não roda Node)

O GitHub Pages só hospeda páginas estáticas e **não roda o servidor**,
então as marcações não seriam salvas. Para ficar online de verdade,
hospede este projeto num serviço Node gratuito, por exemplo:

**Render (recomendado)**
1. No GitHub, deixe o repositório público.
2. Em https://render.com, crie um **Web Service** a partir do repositório.
3. Build Command: deixe vazio (sem dependências). Start Command: `node server.js`
4. O Render dá um endereço `https://desafio-30-mil.onrender.com` — é esse
   link que você abre em qualquer aparelho.

**Railway** — mesmo fluxo: novo projeto a partir do GitHub, Start Command
`node server.js`.

> Atenção: no plano gratuito do Render o servidor “dorme” sem uso e o
> arquivo `data/marks.json` pode ser apagado se o serviço for recriado.
> Para guardar o histórico com segurança, baixe o CSV de vez em quando
> (botão “Baixar CSV” na página).

## API

- `GET /api/state` — marcações atuais
- `POST /api/mark` — `{ "number": 150, "date": "2026-12-07" }`
- `DELETE /api/mark/150` — desmarca
- `POST /api/reset` — limpa tudo
- `GET /api/export.csv` — baixa o registro em CSV
