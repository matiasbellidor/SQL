-- Level 1: "Simplified Northwind".
-- Master tables of a food distribution company. Countries and
-- cities are in English (as in the original Northwind database).

CREATE TABLE Categories (
  CategoryID   INTEGER PRIMARY KEY,
  CategoryName TEXT NOT NULL,
  Description  TEXT
);

CREATE TABLE Suppliers (
  SupplierID  INTEGER PRIMARY KEY,
  CompanyName TEXT NOT NULL,
  ContactName TEXT,
  City        TEXT,
  Country     TEXT,
  Phone       TEXT,
  HomePage    TEXT
);

CREATE TABLE Products (
  ProductID       INTEGER PRIMARY KEY,
  ProductName     TEXT NOT NULL,
  SupplierID      INTEGER,
  CategoryID      INTEGER,
  QuantityPerUnit TEXT,
  UnitPrice       REAL,
  UnitsInStock    INTEGER,
  UnitsOnOrder    INTEGER,
  ReorderLevel    INTEGER,
  Discontinued    INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (SupplierID) REFERENCES Suppliers (SupplierID),
  FOREIGN KEY (CategoryID) REFERENCES Categories (CategoryID)
);

CREATE TABLE Customers (
  CustomerID   INTEGER PRIMARY KEY,
  CompanyName  TEXT NOT NULL,
  ContactName  TEXT,
  ContactTitle TEXT,
  City         TEXT,
  Region       TEXT,
  Country      TEXT,
  Phone        TEXT
);

CREATE TABLE Employees (
  EmployeeID INTEGER PRIMARY KEY,
  FirstName  TEXT NOT NULL,
  LastName   TEXT NOT NULL,
  Title      TEXT,
  Department TEXT,
  HireDate   TEXT,
  Salary     REAL,
  City       TEXT,
  Country    TEXT,
  ReportsTo  INTEGER,
  FOREIGN KEY (ReportsTo) REFERENCES Employees (EmployeeID)
);
