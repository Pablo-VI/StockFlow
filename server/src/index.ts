// server/src/index.ts
import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import "dotenv/config";

// --- IMPORTACIONES DE PRISMA V7 (RUST-FREE) ---
import { Pool } from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
// Importamos el cliente generado localmente (No de node_modules)
// Al usar "type": "module", a veces es necesario apuntar al index.js explícitamente o configurar bien el tsconfig.
// Si te da error de importación, prueba quitando el "/index.js"
import { PrismaClient } from "./generated/client/client.ts";

const app = new Hono();

// --- CONFIGURACIÓN DE BASE DE DATOS ---
// 1. Leemos la URL del .env
const connectionString = process.env.DATABASE_URL;

// 2. Creamos un Pool de conexiones (Postgres puro)
const pool = new Pool({ connectionString });

// 3. Creamos el adaptador de Prisma para Postgres
const adapter = new PrismaPg(pool);

// 4. Inicializamos Prisma con el adaptador
const prisma = new PrismaClient({ adapter });

// --- MIDDLEWARES ---
// Habilitamos CORS para que el Frontend (puerto 5173) pueda hablarnos
app.use("/*", cors());

// --- RUTAS DE LA API ---

// 1. Test de vida
app.get("/", (c) => {
  return c.text("StockFlow API (Prisma v7) is ready! 🚀");
});

// 2. GET /products: Obtener inventario
app.get("/products", async (c) => {
  try {
    const products = await prisma.product.findMany({
      orderBy: { id: "asc" },
    });
    return c.json(products);
  } catch (e) {
    console.error(e);
    return c.json({ error: "Error al obtener productos" }, 500);
  }
});

// 3. POST /products: Crear producto (Para poblar la db)
app.post("/products", async (c) => {
  try {
    const body = await c.req.json();
    const product = await prisma.product.create({
      data: {
        name: body.name,
        sku: body.sku,
        price: Number(body.price),
        stock: Number(body.stock),
      },
    });
    return c.json(product);
  } catch (e) {
    console.error(e);
    return c.json({ error: "Error al crear producto" }, 400);
  }
});

// 4. POST /movements: LA LÓGICA DE NEGOCIO (Transacción)
app.post("/movements", async (c) => {
  try {
    const body = await c.req.json();
    const { productId, type, quantity } = body;

    // Usamos una transacción: O se guardan las dos cosas, o ninguna.
    const result = await prisma.$transaction(async (tx: any) => {
      // A. Guardar el movimiento en el historial
      const movement = await tx.stockMovement.create({
        data: {
          productId: Number(productId),
          type: type, // "IN" o "OUT"
          quantity: Number(quantity),
        },
      });

      // B. Calcular si sumamos o restamos
      const change = type === "IN" ? Number(quantity) : -Number(quantity);

      // C. Actualizar el stock del producto
      const updatedProduct = await tx.product.update({
        where: { id: Number(productId) },
        data: {
          stock: { increment: change }, // Prisma hace la matemática segura
        },
      });

      return { movement, newStock: updatedProduct.stock };
    });

    return c.json(result);
  } catch (e) {
    console.error(e);
    return c.json({ error: "Error al registrar movimiento" }, 400);
  }
});

// --- ARRANQUE DEL SERVIDOR ---
const port = 3000;
console.log(`Server is running on port ${port}`);

serve({
  fetch: app.fetch,
  port,
});
