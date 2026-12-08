import { sessionMiddleware } from "./middleware/session.js";
import express from "express";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { profileRouter } from "./routes/profile.js";
import { ordersRouter } from "./routes/orders.js";

const app = express();
const port = Number(process.env.PORT ?? 3000);

if (process.env.NODE_ENV === "production") {
  app.set("trust proxy", 1);
}
app.use(express.json({ limit: "16kb" }));
app.use(sessionMiddleware);

app.use("/api/products", productsRouter);
app.use("/api/auth", authRouter);
app.use("/api/profile", profileRouter);
app.use("/api/orders", ordersRouter);

app.use("/api", (_req, res) => {
  res.status(404).json({ message: "API route not found." });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`Server running at port ${port}`);
});
