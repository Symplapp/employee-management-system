const express = require("express");
const {
  getUsers,
  saveUsers,
  getNextUserId
} = require("../utils/fileDb");

const router = express.Router();

router.get("/admin/login", (req, res) => {
  res.render("admin-login", {
    title: "Admin Login",
    error: null
  });
});

router.post("/admin/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const users = await getUsers();
    const adminUser = users.find(
      (user) =>
        user.username === username &&
        user.password === password &&
        user.role === "admin"
    );

    if (!adminUser) {
      return res.status(401).render("admin-login", {
        title: "Admin Login",
        error: "Invalid admin credentials."
      });
    }

    res.cookie(
      "user",
      JSON.stringify({
        id: adminUser.id,
        username: adminUser.username,
        role: adminUser.role
      }),
      { httpOnly: true }
    );

    return res.redirect("/admin/dashboard");
  } catch (error) {
    return res.status(500).render("admin-login", {
      title: "Admin Login",
      error: "Something went wrong. Please try again."
    });
  }
});

router.get("/signup", (req, res) => {
  res.render("signup", {
    title: "Sign Up",
    error: null,
    success: null
  });
});

router.post("/signup", async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).render("signup", {
      title: "Sign Up",
      error: "Username and password are required.",
      success: null
    });
  }

  try {
    const users = await getUsers();
    const existingUser = users.find((user) => user.username === username);

    if (existingUser) {
      return res.status(409).render("signup", {
        title: "Sign Up",
        error: "Username already exists.",
        success: null
      });
    }

    const newUser = {
      id: await getNextUserId(),
      username,
      password,
      role: "user"
    };

    users.push(newUser);
    await saveUsers(users);

    return res.render("signup", {
      title: "Sign Up",
      error: null,
      success: "Account created successfully. You can now log in."
    });
  } catch (error) {
    return res.status(500).render("signup", {
      title: "Sign Up",
      error: "Unable to create account.",
      success: null
    });
  }
});

router.get("/login", (req, res) => {
  res.render("user-login", {
    title: "User Login",
    error: null
  });
});

router.post("/login", async (req, res) => {
  const { username, password } = req.body;

  try {
    const users = await getUsers();
    const matchedUser = users.find(
      (user) =>
        user.username === username &&
        user.password === password &&
        user.role === "user"
    );

    if (!matchedUser) {
      return res.status(401).render("user-login", {
        title: "User Login",
        error: "Invalid user credentials."
      });
    }

    res.cookie(
      "user",
      JSON.stringify({
        id: matchedUser.id,
        username: matchedUser.username,
        role: matchedUser.role
      }),
      { httpOnly: true }
    );

    return res.redirect("/directory");
  } catch (error) {
    return res.status(500).render("user-login", {
      title: "User Login",
      error: "Something went wrong."
    });
  }
});

router.get("/logout", (req, res) => {
  res.clearCookie("user");
  res.redirect("/admin/login");
});

module.exports = router;