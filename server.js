require("dotenv").config();

const { app } = require("./src/app");
const { PORT } = require("./src/config/env");
const { initializeDatabase } = require("./src/database/initializeDatabase");

initializeDatabase()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`BlogSpace is running at http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Failed to initialize PostgreSQL database:");
    console.error(error);
    process.exit(1);
  });
