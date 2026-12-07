// Desafio R$ 30 mil — servidor Node.js sem dependências externas.
// Salva as marcações em data/marks.json, no servidor, por isso
// qualquer aparelho que abrir o site vê as mesmas marcações.
const http = require("http");
const fs = require("fs");
const path = require("path");

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "marks.json");
const PUBLIC_DIR = path.join(__dirname, "public");

function loadMarks() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  } catch {
    return {}; // { "1": "2026-12-07", "150": "2026-12-08" }
  }
}

function saveMarks(marks) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DATA_FILE + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(marks, null, 2));
  fs.renameSync(tmp, DATA_FILE);
}

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".csv": "text/csv; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".svg": "image/svg+xml",
};

function send(res, status, body, type = "application/json; charset=utf-8") {
  res.writeHead(status, { "Content-Type": type });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (chunk) => (data += chunk));
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  const pathname = url.pathname;

  // --- API ---
  if (pathname === "/api/state" && req.method === "GET") {
    return send(res, 200, JSON.stringify({ marks: loadMarks() }));
  }

  if (pathname === "/api/mark" && req.method === "POST") {
    try {
      const { number, date } = JSON.parse(await readBody(req));
      const n = Number(number);
      if (!Number.isInteger(n) || n < 1 || n > 250) {
        return send(res, 400, JSON.stringify({ error: "Número inválido (1 a 250)." }));
      }
      const marks = loadMarks();
      marks[String(n)] = date || new Date().toISOString().slice(0, 10);
      saveMarks(marks);
      return send(res, 200, JSON.stringify({ marks }));
    } catch {
      return send(res, 400, JSON.stringify({ error: "JSON inválido." }));
    }
  }

  if (pathname.startsWith("/api/mark/") && req.method === "DELETE") {
    const n = Number(pathname.split("/")[3]);
    const marks = loadMarks();
    delete marks[String(n)];
    saveMarks(marks);
    return send(res, 200, JSON.stringify({ marks }));
  }

  if (pathname === "/api/reset" && req.method === "POST") {
    saveMarks({});
    return send(res, 200, JSON.stringify({ marks: {} }));
  }

  if (pathname === "/api/export.csv" && req.method === "GET") {
    const marks = loadMarks();
    const lines = ["numero,valor,data"];
    for (let i = 1; i <= 250; i++) {
      lines.push(`${i},${i},${marks[String(i)] || ""}`);
    }
    res.writeHead(200, {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="desafio-30-mil.csv"',
    });
    return res.end(lines.join("\n"));
  }

  // --- Arquivos estáticos ---
  let filePath = path.join(PUBLIC_DIR, pathname === "/" ? "index.html" : pathname);
  if (!filePath.startsWith(PUBLIC_DIR)) return send(res, 403, "Proibido", "text/plain");
  try {
    const data = fs.readFileSync(filePath);
    return send(res, 200, data, MIME[path.extname(filePath)] || "application/octet-stream");
  } catch {
    return send(res, 404, "Não encontrado", "text/plain");
  }
});

server.listen(PORT, () => {
  console.log(`Desafio R$ 30 mil rodando em http://localhost:${PORT}`);
});
