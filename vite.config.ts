import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// Every JSX element goes through src/i18n's runtime, which translates text at the leaf (handoff 17).
const i18n = (): Plugin => ({
  name: "gloo-i18n-jsx",
  enforce: "pre",
  resolveId(id, importer) {
    if (importer?.includes("/src/i18n/jsx-")) return null;
    if (id === "react/jsx-runtime") return fileURLToPath(new URL("./src/i18n/jsx-runtime.ts", import.meta.url));
    if (id === "react/jsx-dev-runtime") return fileURLToPath(new URL("./src/i18n/jsx-dev-runtime.ts", import.meta.url));
    return null;
  },
});

// base "./" so the static build opens from any folder or link.
export default defineConfig({ plugins: [i18n(), react()], base: "./" });
