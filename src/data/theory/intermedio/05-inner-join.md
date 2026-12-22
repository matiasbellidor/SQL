Los datos están repartidos en varias tablas para no repetirlos. Un **JOIN** los vuelve a juntar en un solo resultado, uniendo filas de dos tablas cuando se cumple una condición.

### La idea

En `Orders` cada pedido guarda solo el `CustomerID`. Para ver el nombre del cliente hay que ir a `Customers`:

```sql
SELECT o.OrderID, c.CompanyName, o.OrderDate
FROM Orders o
INNER JOIN Customers c ON c.CustomerID = o.CustomerID
ORDER BY o.OrderID
LIMIT 8;
```

- `INNER JOIN Customers c` indica la tabla que se suma y su alias.
- `ON c.CustomerID = o.CustomerID` es la condición de unión: la clave primaria de un lado contra la clave foránea del otro.

### INNER JOIN: solo las coincidencias

`INNER JOIN` (o simplemente `JOIN`) devuelve únicamente las filas que tienen pareja en **las dos** tablas. Un pedido sin cliente válido o un cliente sin pedidos no aparecen.

```text
Customers        Orders
   A  ----------  pedido 1
   A  ----------  pedido 2
   B  ----------  pedido 3
   C  (sin pedidos: no aparece)
```

### Alias de tablas

Con alias (`o`, `c`) se escribe menos y se evita la ambigüedad cuando dos tablas tienen una columna con el mismo nombre. Si una columna existe en las dos tablas, hay que anteponer el alias, por ejemplo `c.CustomerID`; si no, SQLite devuelve «ambiguous column name».

### Un JOIN más un GROUP BY

Pedidos y facturación por cliente:

```sql
SELECT c.CompanyName,
       COUNT(DISTINCT o.OrderID) AS pedidos,
       ROUND(SUM(od.Quantity * od.UnitPrice * (1 - od.Discount)), 2) AS facturacion
FROM Customers c
INNER JOIN Orders o ON o.CustomerID = c.CustomerID
INNER JOIN OrderDetails od ON od.OrderID = o.OrderID
GROUP BY c.CustomerID, c.CompanyName
ORDER BY facturacion DESC
LIMIT 5;
```

### El error clásico: olvidar el ON

Un JOIN sin condición (`CROSS JOIN`) combina **cada fila de una tabla con cada fila de la otra**:

```sql
SELECT COUNT(*) AS combinaciones
FROM Categories
CROSS JOIN Shippers;
```

9 categorías por 3 transportistas dan 27 filas. Con tablas de miles de filas, un producto cartesiano accidental multiplica el resultado y puede colgar la consulta.
