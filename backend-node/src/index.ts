import { createApp } from "./app";
import { initDb, pool } from "./db";

const PORT = Number(process.env.PORT || 4000);

initDb()
  .then(() => {
    createApp(pool).listen(PORT, "0.0.0.0", () =>
      console.log(`Node API running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("Could not connect to PostgreSQL:", err.message);
    process.exit(1);
  });
