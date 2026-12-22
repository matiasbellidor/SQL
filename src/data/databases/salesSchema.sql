-- Level 2 (loaded on top of northwindSchema.sql): 2026 sales.
-- Orders and OrderDetails connect customers, employees and products.

CREATE TABLE Shippers (
  ShipperID   INTEGER PRIMARY KEY,
  CompanyName TEXT NOT NULL,
  Phone       TEXT
);

CREATE TABLE Orders (
  OrderID      INTEGER PRIMARY KEY,
  CustomerID   INTEGER NOT NULL,
  EmployeeID   INTEGER NOT NULL,
  OrderDate    TEXT NOT NULL,   -- YYYY-MM-DD format
  RequiredDate TEXT,
  ShippedDate  TEXT,            -- NULL = not shipped yet
  ShipperID    INTEGER,
  Freight      REAL,
  ShipCountry  TEXT,
  FOREIGN KEY (CustomerID) REFERENCES Customers (CustomerID),
  FOREIGN KEY (EmployeeID) REFERENCES Employees (EmployeeID),
  FOREIGN KEY (ShipperID)  REFERENCES Shippers (ShipperID)
);

CREATE TABLE OrderDetails (
  OrderID   INTEGER NOT NULL,
  ProductID INTEGER NOT NULL,
  UnitPrice REAL NOT NULL,
  Quantity  INTEGER NOT NULL,
  Discount  REAL NOT NULL DEFAULT 0,  -- 0.10 = 10 %
  PRIMARY KEY (OrderID, ProductID),
  FOREIGN KEY (OrderID)   REFERENCES Orders (OrderID),
  FOREIGN KEY (ProductID) REFERENCES Products (ProductID)
);
