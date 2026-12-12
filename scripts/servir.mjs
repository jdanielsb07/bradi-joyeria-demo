// Servidor local sin dependencias: sirve la carpeta out/ y abre el navegador.
// Uso: node scripts/servir.mjs   (no necesita internet)
import { exec } from "node:child_process";
import { createReadStream, existsSync, statSync } from "node:fs";
import { createServer } from "node:http";
import { networkInterfaces } from "node:os";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(fileURLToPath(new URL(".", import.meta.url)), "..", "out");
if (!existsSync(raiz)) {
  console.error("No existe la carpeta out/. Corre primero: npm run build");
  process.exit(1);
}

const tipos = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

function resolver(url) {
  const ruta = normalize(decodeURIComponent(url.split("?")[0])).replace(/^(\.\.[/\\])+/, "");
  const candidatos = [join(raiz, ruta), join(raiz, ruta, "index.html"), join(raiz, ruta + ".html")];
  return candidatos.find((c) => c.startsWith(raiz) && existsSync(c) && statSync(c).isFile());
}

const servidor = createServer((req, res) => {
  const archivo = resolver(req.url ?? "/");
  if (!archivo) {
    res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" });
    createReadStream(join(raiz, "404.html")).pipe(res);
    return;
  }
  res.writeHead(200, { "Content-Type": tipos[extname(archivo)] ?? "application/octet-stream" });
  createReadStream(archivo).pipe(res);
});

function abrir(url) {
  const cmd = process.platform === "win32" ? `start "" "${url}"` : process.platform === "darwin" ? `open "${url}"` : `xdg-open "${url}"`;
  exec(cmd, () => {});
}

function iniciar(puerto) {
  servidor.once("error", (e) => (e.code === "EADDRINUSE" ? iniciar(puerto + 1) : (console.error(e), process.exit(1))));
  servidor.listen(puerto, "0.0.0.0", () => {
    const local = `http://localhost:${puerto}`;
    const red = Object.values(networkInterfaces()).flat().find((i) => i && i.family === "IPv4" && !i.internal)?.address;
    console.log("\n  Bradi Joyería · demo");
    console.log(`  En esta laptop:   ${local}`);
    if (red) console.log(`  En tu celular:    http://${red}:${puerto}  (misma red Wi-Fi)`);
    console.log("\n  Para detenerlo cierra esta ventana o presiona Ctrl+C.\n");
    if (!process.argv.includes("--sin-navegador")) abrir(local);
  });
}

iniciar(Number(process.env.PORT) || 3000);
