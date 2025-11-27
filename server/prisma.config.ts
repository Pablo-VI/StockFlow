// server/prisma.config.ts
import "dotenv/config"; // Carga el archivo .env
import { defineConfig, env } from "prisma/config";

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations", // Dónde se guardan los SQL de migración
  },
  datasource: {
    url: env("DATABASE_URL"), // Aquí es donde Prisma CLI busca la conexión
  },
});
