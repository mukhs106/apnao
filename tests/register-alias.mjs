// Node equivalent of the build alias in vite.config.js: resolves the Base44 prototype's "@/lib/x" alias.
import { register } from "node:module";
register("./alias-hooks.mjs", import.meta.url);
