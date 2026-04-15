describe("Employee Management System", () => {
  it("loads the admin login page", () => {
    cy.visit("/admin/login");
    cy.contains("Admin Login").should("exist");
  });

  it("logs in as admin and opens dashboard", () => {
    cy.visit("/admin/login");
    cy.get('input[name="username"]').type("admin");
    cy.get('input[name="password"]').type("password123");
    cy.get('button[type="submit"]').click();
    cy.contains("Welcome, Admin!").should("exist");
  });

  it("opens employee directory after user login", () => {
    cy.visit("/login");
    cy.get('input[name="username"]').type("user1");
    cy.get('input[name="password"]').type("user123");
    cy.get('button[type="submit"]').click();
    cy.contains("Employee Directory").should("exist");
  });
});