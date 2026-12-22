Esta sección no está en el curso de Dalto, pero es lo que más se usa en análisis de datos corporativo: consultas largas que se leen de arriba hacia abajo y rankings por grupo.

### CTE: expresiones de tabla comunes

Una **CTE** (*Common Table Expression*) le pone nombre a un resultado intermedio con `WITH`. Es una subconsulta más legible, que además se puede usar varias veces:

```sql
WITH ingreso_cliente AS (
  SELECT c.CompanyName,
         ROUND(SUM(od.Quantity * od.UnitPrice * (1 - od.Discount)), 2) AS total
  FROM Customers c
  INNER JOIN Orders o ON o.CustomerID = c.CustomerID
  INNER JOIN OrderDetails od ON od.OrderID = o.OrderID
  GROUP BY c.CustomerID, c.CompanyName
)
SELECT CompanyName, total
FROM ingreso_cliente
WHERE total > (SELECT AVG(total) FROM ingreso_cliente)
ORDER BY total DESC;
```

Se pueden encadenar varias, separadas por comas: cada una puede usar las anteriores.

### CTE recursiva: recorrer jerarquías

Una CTE puede llamarse a sí misma. Sirve para jerarquías, como el organigrama de `Employees` (cada empleado reporta a otro):

```sql
WITH RECURSIVE organigrama AS (
  SELECT EmployeeID, FirstName, LastName, ReportsTo, 0 AS nivel
  FROM Employees
  WHERE ReportsTo IS NULL
  UNION ALL
  SELECT e.EmployeeID, e.FirstName, e.LastName, e.ReportsTo, o.nivel + 1
  FROM Employees e
  INNER JOIN organigrama o ON e.ReportsTo = o.EmployeeID
)
SELECT nivel, FirstName, LastName
FROM organigrama
ORDER BY nivel, LastName;
```

Primero arranca con quien no reporta a nadie, y después agrega a sus reportes, nivel por nivel.

### Funciones de ventana

Una **función de ventana** calcula sobre un conjunto de filas relacionadas **sin colapsarlas** (a diferencia de `GROUP BY`). Se reconocen por `OVER (...)`.

```sql
SELECT ProductName,
       CategoryID,
       UnitPrice,
       RANK() OVER (PARTITION BY CategoryID ORDER BY UnitPrice DESC) AS puesto_en_categoria
FROM Products
ORDER BY CategoryID, puesto_en_categoria;
```

- `PARTITION BY` divide las filas en grupos (como `GROUP BY`, pero sin juntarlas).
- `ORDER BY` dentro de `OVER` define el orden dentro de cada grupo.

| Función | Qué hace |
|---|---|
| `ROW_NUMBER()` | Numera 1, 2, 3... sin empates |
| `RANK()` | Numera con empates (1, 2, 2, 4) |
| `LAG(col)` / `LEAD(col)` | Valor de la fila anterior o siguiente |
| `SUM(col) OVER (...)` | Suma acumulada o por grupo |

### Un total acumulado por mes

```sql
WITH mensual AS (
  SELECT strftime('%Y-%m', OrderDate) AS mes, COUNT(*) AS pedidos
  FROM Orders
  GROUP BY mes
)
SELECT mes,
       pedidos,
       SUM(pedidos) OVER (ORDER BY mes) AS acumulado
FROM mensual
ORDER BY mes;
```
