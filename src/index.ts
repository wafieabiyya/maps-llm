import express from "express";
import helmet from "helmet";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { env } from "./config.js";

//routes
import directionsRoute from "./routes/directions.route.js";
import healthRoute from "./routes/health.route.js";
import searchRoute from "./routes/search.route.js";

const app = express();

// security & basics
app.use(helmet());
app.use(cors({ origin: true }));
app.use(express.json({ limit: "1mb" }));
app.use(
  rateLimit({
    windowMs: 60_000,
    max: 60,
    standardHeaders: true,
    legacyHeaders: false,
  }),
);

// routes
app.use("/", healthRoute);
app.use("/api", searchRoute);
app.use("/api", directionsRoute);

// global error handler
app.use((err: any, _req: any, res: any, _next: any) => {
  console.error(err);
  res.status(400).json({ error: err?.message ?? "Bad Request" });
});

app.listen(env.PORT, () => {
  console.log(`server running on http://localhost:${env.PORT}`);
});
