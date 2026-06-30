const express = require("express");
const path = require("path");
const { PUBLIC_DIR, TEMPLATE_DIR } = require("./config/env");
const { authRoutes } = require("./routes/authRoutes");
const { postRoutes } = require("./routes/postRoutes");
const { errorMiddleware } = require("./middleware/errorMiddleware");

const app = express();

app.use(express.json({ limit: "1mb" }));
app.use("/css", express.static(path.join(PUBLIC_DIR, "css")));
app.use("/js", express.static(path.join(PUBLIC_DIR, "js")));

app.get("/", (req, res) => {
  res.sendFile(path.join(TEMPLATE_DIR, "index.html"));
});

app.use("/api", authRoutes);
app.use("/api", postRoutes);

app.use((req, res) => {
  res.sendFile(path.join(TEMPLATE_DIR, "index.html"));
});

app.use(errorMiddleware);

module.exports = { app };
