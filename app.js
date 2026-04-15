const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");

const { attachUser } = require("./middleware/authMiddleware");
const { ensureSeedData } = require("./utils/fileDb");

const authRoutes = require("./routes/authRoutes");
const adminRoutes = require("./routes/adminRoutes");
const employeeRoutes = require("./routes/employeeRoutes");

const app = express();
const PORT = 3000;

// View engine
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));
app.use(attachUser);

// Routes
app.use("/", authRoutes);
app.use("/", adminRoutes);
app.use("/", employeeRoutes);

app.get("/", (req, res) => {
  if (req.user?.role === "admin") {
    return res.redirect("/admin/dashboard");
  }

  if (req.user) {
    return res.redirect("/directory");
  }

  return res.redirect("/admin/login");
});

// 404 handler
app.use((req, res) => {
  res.status(404).send("404 - Page not found");
});

// Start server
(async () => {
  try {
    await ensureSeedData();
    app.listen(PORT, () => {
      console.log(`EMS app running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error);
  }
})();