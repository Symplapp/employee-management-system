const fs = require("fs/promises");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");
const usersFile = path.join(dataDir, "users.json");
const employeesFile = path.join(dataDir, "employees.json");

async function ensureDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

async function fileExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function readJson(filePath) {
  const content = await fs.readFile(filePath, "utf-8");
  return JSON.parse(content);
}

async function writeJson(filePath, data) {
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

async function ensureSeedData() {
  await ensureDir();

  if (!(await fileExists(usersFile))) {
    const seedUsers = [
      {
        id: 1,
        username: "admin",
        password: "password123",
        role: "admin"
      },
      {
        id: 2,
        username: "user1",
        password: "user123",
        role: "user"
      }
    ];
    await writeJson(usersFile, seedUsers);
  }

  if (!(await fileExists(employeesFile))) {
    const seedEmployees = [
      {
        id: 1,
        name: "Olivia Smith",
        designation: "Software Engineer",
        email: "olivia.smith@company.com",
        contact: "+1-425-555-1010",
        department: "Engineering",
        joiningDate: "2023-04-10",
        location: "San Francisco, CA"
      },
      {
        id: 2,
        name: "James Johnson",
        designation: "Team Lead",
        email: "james.johnson@company.com",
        contact: "+1-425-555-1011",
        department: "Product",
        joiningDate: "2022-09-15",
        location: "New York, NY"
      },
      {
        id: 3,
        name: "Sophia Brown",
        designation: "QA Engineer",
        email: "sophia.brown@company.com",
        contact: "+1-425-555-1012",
        department: "QA",
        joiningDate: "2024-01-18",
        location: "Austin, TX"
      }
    ];
    await writeJson(employeesFile, seedEmployees);
  }
}

async function getUsers() {
  return readJson(usersFile);
}

async function saveUsers(users) {
  return writeJson(usersFile, users);
}

async function getEmployees() {
  return readJson(employeesFile);
}

async function saveEmployees(employees) {
  return writeJson(employeesFile, employees);
}

async function getNextUserId() {
  const users = await getUsers();
  return users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
}

async function getNextEmployeeId() {
  const employees = await getEmployees();
  return employees.length ? Math.max(...employees.map((e) => e.id)) + 1 : 1;
}

module.exports = {
  ensureSeedData,
  getUsers,
  saveUsers,
  getEmployees,
  saveEmployees,
  getNextUserId,
  getNextEmployeeId
};