const express = require("express");
const { requireAdmin } = require("../middleware/authMiddleware");
const {
  getEmployees,
  saveEmployees,
  getNextEmployeeId
} = require("../utils/fileDb");

const router = express.Router();

router.get("/admin/dashboard", requireAdmin, async (req, res) => {
  try {
    const employees = await getEmployees();
    const recentEmployees = [...employees].slice(-4).reverse();

    res.render("admin-dashboard", {
      title: "Admin Dashboard",
      user: req.user,
      employees,
      totalEmployees: employees.length,
      recentEmployees
    });
  } catch (error) {
    res.status(500).send("Unable to load dashboard.");
  }
});

router.get("/admin/employees/new", requireAdmin, (req, res) => {
  res.render("add-employee", {
    title: "Add Employee",
    employee: null,
    error: null
  });
});

router.post("/admin/employees", requireAdmin, async (req, res) => {
  const {
    name,
    designation,
    email,
    contact,
    department,
    joiningDate,
    location
  } = req.body;

  if (
    !name ||
    !designation ||
    !email ||
    !contact ||
    !department ||
    !joiningDate ||
    !location
  ) {
    return res.status(400).render("add-employee", {
      title: "Add Employee",
      employee: req.body,
      error: "All fields are required."
    });
  }

  try {
    const employees = await getEmployees();

    const newEmployee = {
      id: await getNextEmployeeId(),
      name,
      designation,
      email,
      contact,
      department,
      joiningDate,
      location
    };

    employees.push(newEmployee);
    await saveEmployees(employees);

    res.redirect("/admin/dashboard");
  } catch (error) {
    res.status(500).render("add-employee", {
      title: "Add Employee",
      employee: req.body,
      error: "Could not add employee."
    });
  }
});

router.get("/admin/employees/:id/edit", requireAdmin, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const employee = employees.find((item) => item.id === employeeId);

    if (!employee) {
      return res.status(404).send("Employee not found.");
    }

    res.render("edit-employee", {
      title: "Edit Employee",
      employee,
      error: null
    });
  } catch (error) {
    res.status(500).send("Could not load employee.");
  }
});

router.post("/admin/employees/:id/update", requireAdmin, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const index = employees.findIndex((item) => item.id === employeeId);

    if (index === -1) {
      return res.status(404).send("Employee not found.");
    }

    employees[index] = {
      ...employees[index],
      name: req.body.name,
      designation: req.body.designation,
      email: req.body.email,
      contact: req.body.contact,
      department: req.body.department,
      joiningDate: req.body.joiningDate,
      location: req.body.location
    };

    await saveEmployees(employees);
    res.redirect("/admin/dashboard");
  } catch (error) {
    res.status(500).send("Could not update employee.");
  }
});

router.post("/admin/employees/:id/delete", requireAdmin, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const filtered = employees.filter((item) => item.id !== employeeId);

    await saveEmployees(filtered);
    res.redirect("/admin/dashboard");
  } catch (error) {
    res.status(500).send("Could not delete employee.");
  }
});

module.exports = router;