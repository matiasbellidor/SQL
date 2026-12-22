Las tablas de una base relacional no viven aisladas: se conectan mediante **claves**.

### Clave primaria (PRIMARY KEY)

Es la columna (o conjunto de columnas) que identifica de forma única a cada fila. Cumple tres reglas: no se repite, no puede ser NULL y no debería cambiar con el tiempo. En `Customers`, la clave primaria es `CustomerID`:

```sql
SELECT CustomerID, CompanyName
FROM Customers
WHERE CustomerID = 8;
```

### Clave foránea (FOREIGN KEY)

Es una columna que guarda el valor de la clave primaria de **otra tabla**. Así se relacionan dos tablas sin repetir datos. `Products.CategoryID` apunta a `Categories.CategoryID`:

```sql
SELECT ProductName, CategoryID
FROM Products
WHERE CategoryID = 4;
```

El nombre de la categoría no se repite en cada producto: vive una sola vez en `Categories`. Si cambia, se cambia en un solo lugar.

> **Adelanto del nivel 2.** Para ver el nombre de la categoría junto a cada producto se usa un `JOIN`. Por ahora alcanza con entender la idea.

### Qué pasa si la clave foránea no existe

Cuando las claves foráneas están activadas (`PRAGMA foreign_keys = ON`), la base rechaza datos que apunten a algo inexistente:

```sqlerr
PRAGMA foreign_keys = ON;
INSERT INTO Products (ProductID, ProductName, CategoryID) VALUES (900, 'Producto sin categoría real', 999);
```

SQLite viene con esa verificación apagada por defecto. Otros motores, como PostgreSQL y MySQL con InnoDB, la tienen siempre activa.

### Northwind: la base de práctica

Northwind es una base de ejemplo clásica de una empresa distribuidora de alimentos. La versión de este curso es una versión simplificada con datos ficticios:

| Tabla | Qué guarda |
|---|---|
| `Customers` | Clientes: empresa, contacto, ciudad, región, país |
| `Employees` | Empleados: cargo, área, ingreso, sueldo, a quién reportan |
| `Suppliers` | Proveedores |
| `Categories` | Categorías de productos |
| `Products` | Productos: precio, stock, categoría y proveedor |

Los países y las ciudades están en inglés, como en la base original. Los niveles siguientes suman las tablas de pedidos y ventas.
