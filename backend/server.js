require("dotenv").config();
const express = require("express");
const cors = require("cors");
const conversationsRouter = require("./src/routes/conversationRoutes");
const messagesRouter = require("./src/routes/messageRoutes");
const { connectDatabase } = require("./src/models/database");
const { seedInitialData } = require("./src/models/seed");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "ok" });
});

app.use("/api/conversations", conversationsRouter);
app.use("/api/messages", messagesRouter);

app.use((err, req, res, next) => {
  const status = err.status || 500;
  const message = err.message || "Internal server error";
  res.status(status).json({ error: message });
});

const port = process.env.PORT || 4000;

async function start() {
  try {
    await connectDatabase();
    await seedInitialData();
    app.listen(port, () => {
      console.log(`Backend listening on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
    process.exit(1);
  }
}

start();
