import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const base = "/apnao/";
const path = (p) => fileURLToPath(new URL(p, import.meta.url));

/** GitHub Pages redirects /demo to /demo/. Do the same locally, so the demo's relative image paths resolve. */
const redirectDemo = (server) => {
  server.middlewares.use((req, res, next) => {
    const [pathname, query] = (req.url ?? "").split("?");
    if (pathname !== `${base}demo`) return next();
    res.writeHead(301, { Location: `${base}demo/${query ? `?${query}` : ""}` }).end();
  });
};

export default defineConfig({
  base,
  appType: "mpa",
  plugins: [
    react(),
    { name: "demo-trailing-slash", configureServer: redirectDemo, configurePreviewServer: redirectDemo },
    {
      // Hot reload needs inline scripts and a websocket, which the policy blocks. Builds keep it.
      name: "no-csp-in-dev",
      apply: "serve",
      transformIndexHtml: { order: "pre", handler: (html) => html.replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/, "") },
    },
  ],
  // The prototype's source files import with its original "@/lib" alias.
  resolve: { alias: { "@/lib": path("./demo/sources/rozana") } },
  build: { rolldownOptions: { input: { home: path("./index.html"), demo: path("./demo/index.html") } } },
});
