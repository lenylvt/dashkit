import { Hono } from "hono";
import { HTTPException } from "hono/http-exception";

const app = new Hono<{ Bindings: Env }>();

// Mount each feature here, chained so AppType carries every route:
// const routes = app.route("/api/invoices", invoiceRoutes).route("/api/users", userRoutes);
const routes = app;

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json({ error: { code: error.status, message: error.message } }, error.status);
  }
  console.error(error);
  return c.json({ error: { code: 500, message: "Internal error" } }, 500);
});

export type AppType = typeof routes;
export default app;
