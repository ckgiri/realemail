// Serves the demo page at http://localhost:4173.
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const port = Number(process.env.PORT ?? 4173);
createServer(async ({ url }, response) => {
  const script = /^\/\w+\.js$/.test(url);
  const file = script ? `../dist${url}` : './demo.html';
  response.setHeader('Content-Type', script ? 'text/javascript' : 'text/html');
  response.end(await readFile(new URL(file, import.meta.url)).catch(() => ''));
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`));
