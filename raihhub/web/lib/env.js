import "server-only";
import pkg from "@next/env";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Dimuat di setiap modul server yang butuh rahasia. Dev server Next tidak selalu
// mewarisi env dari next.config, jadi file raihhub/.env.local dibaca langsung di sini.
const here = path.dirname(fileURLToPath(import.meta.url));
pkg.loadEnvConfig(path.resolve(here, "../.."), process.env.NODE_ENV !== "production");
