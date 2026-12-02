import { createServer } from 'vite';

const [entry, ...args] = process.argv.slice(2);
if (!entry) throw new Error('Provide a TypeScript script path.');

process.argv = [process.execPath, entry, ...args];
const server = await createServer({ server: { middlewareMode: true, watch: null, ws: false } });
try {
  await server.ssrLoadModule('/' + entry);
} finally {
  await server.close();
}
