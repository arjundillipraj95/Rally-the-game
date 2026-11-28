import { defineConfig } from 'vite';
import { execSync } from 'node:child_process';
// P0.7b: every build carries its id (the commit's short sha) and writes version.json next to the game, so phones on
// different builds never play together and a stale phone is offered the update. The dev server is always 'dev'.
const sha = () => { if (process.env.GITHUB_SHA) return process.env.GITHUB_SHA.slice(0, 8); try { return execSync('git rev-parse --short=8 HEAD').toString().trim(); } catch (e) { return 'b' + Date.now().toString(36); } };
export default defineConfig(({ command }) => {
  const build = command === 'build' ? sha() : 'dev';
  return {
    // Relative base so the built game works at https://<user>.github.io/Rally-the-game/
    base: './',
    define: { __BUILD__: JSON.stringify(build) },
    plugins: [{ name: 'rally-version', apply: 'build', generateBundle() { this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ v: build }) }); } }],
    build: { outDir: 'dist', emptyOutDir: true, assetsDir: 'assets', chunkSizeWarningLimit: 1500, target: 'es2019' },
    server: { host: true },
  };
});
