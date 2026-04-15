const express = require("express");
const { requireAuth, requireAdmin } = require("../middleware/authMiddleware");
const {
  getEmployees,
  saveEmployees,
  getNextEmployeeId
} = require("../utils/fileDb");

const router = express.Router();

router.get("/directory", requireAuth, async (req, res) => {
  try {
    const employees = await getEmployees();

    res.render("employee-directory", {
      title: "Employee Directory",
      employees
    });
  } catch (error) {
    res.status(500).send("Unable to load employee directory.");
  }
});

router.get("/api/employees", requireAuth, async (req, res) => {
  try {
    const employees = await getEmployees();
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch employees." });
  }
});

router.get("/api/employees/:id", requireAuth, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const employee = employees.find((item) => item.id === employeeId);

    if (!employee) {
      return res.status(404).json({ error: "Employee not found." });
    }

    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: "Unable to fetch employee." });
  }
});

router.post("/api/employees", requireAdmin, async (req, res) => {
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
    return res.status(400).json({ error: "All fields are required." });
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

    res.status(201).json(newEmployee);
  } catch (error) {
    res.status(500).json({ error: "Unable to create employee." });
  }
});

router.put("/api/employees/:id", requireAdmin, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const index = employees.findIndex((item) => item.id === employeeId);

    if (index === -1) {
      return res.status(404).json({ error: "Employee not found." });
    }

    employees[index] = {
      ...employees[index],
      ...req.body,
      id: employeeId
    };

    await saveEmployees(employees);
    res.json(employees[index]);
  } catch (error) {
    res.status(500).json({ error: "Unable to update employee." });
  }
});

router.delete("/api/employees/:id", requireAdmin, async (req, res) => {
  const employeeId = Number(req.params.id);

  try {
    const employees = await getEmployees();
    const exists = employees.some((item) => item.id === employeeId);

    if (!exists) {
      return res.status(404).json({ error: "Employee not found." });
    }

    const filtered = employees.filter((item) => item.id !== employeeId);
    await saveEmployees(filtered);

    res.json({ message: "Employee deleted successfully." });
  } catch (error) {
    res.status(500).json({ error: "Unable to delete employee." });
  }
});

module.exports = router;