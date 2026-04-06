const express = require("express");
const cors    = require("cors");
const { errorHandler, notFound } = require("./middleware/errorHandler");
const ticketRoutes = require("./routes/ticketRoutes");
const agentRoutes  = require("./routes/agentRoutes");
const statsRoutes  = require("./routes/statsRoutes");
const { PORT }     = require("./config/constants");

const app = express();

// ── Global Middleware ────────────────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(require("./middleware/requestLogger"));

// ── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/tickets", ticketRoutes);
app.use("/api/agents",  agentRoutes);
app.use("/api/stats",   statsRoutes);

// ── Error Handling ────────────────────────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅  SupportOps API  →  http://localhost:${PORT}`);
  console.log(`   Tickets : http://localhost:${PORT}/api/tickets`);
  console.log(`   Agents  : http://localhost:${PORT}/api/agents`);
  console.log(`   Stats   : http://localhost:${PORT}/api/stats\n`);
});

module.exports = app;