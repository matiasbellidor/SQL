`INNER JOIN` descarta lo que no tiene pareja. Muchas veces eso es justo lo que no querés: listar **todos** los clientes, incluso los que nunca compraron. Para eso están los JOIN externos.

### LEFT JOIN: conserva todo lo de la izquierda

Devuelve todas las filas de la tabla de la **izquierda** (la que escribís antes del `JOIN`). Si no hay pareja en la derecha, sus columnas vienen en `NULL`.

```sql
SELECT c.CompanyName, o.OrderID
FROM Customers c
LEFT JOIN Orders o ON o.CustomerID = c.CustomerID
WHERE c.CustomerID IN (1, 28)
ORDER BY c.CustomerID, o.OrderID
LIMIT 10;
```

El cliente 28 no tiene pedidos: aparece una sola vez, con `OrderID` en NULL.

### El patrón «los que no tienen»

Filtrar por el NULL de la tabla de la derecha deja **solo** las filas sin pareja:

```sql
SELECT c.CompanyName, c.Country
FROM Customers c
LEFT JOIN Orders o ON o.CustomerID = c.CustomerID
WHERE o.OrderID IS NULL;
```

### Contar con LEFT JOIN

Para que las filas sin pareja cuenten como cero, contá una columna de la tabla de la derecha (no `COUNT(*)`):

```sql
SELECT c.CompanyName, COUNT(o.OrderID) AS pedidos
FROM Customers c
LEFT JOIN Orders o ON o.CustomerID = c.CustomerID
GROUP BY c.CustomerID, c.CompanyName
ORDER BY pedidos, c.CompanyName
LIMIT 5;
```

### RIGHT JOIN y FULL JOIN

`RIGHT JOIN` es lo opuesto: conserva todo lo de la **derecha**. Siempre se puede reescribir como `LEFT JOIN` invirtiendo las tablas, y por eso mucha gente solo usa `LEFT`.

```sql
SELECT c.CategoryName, COUNT(p.ProductID) AS productos
FROM Products p
RIGHT JOIN Categories c ON c.CategoryID = p.CategoryID
GROUP BY c.CategoryID, c.CategoryName
ORDER BY productos, c.CategoryName;
```

La categoría Panadería no tiene productos y aparece con 0. `FULL JOIN` conserva las filas sin pareja de **ambos** lados.

### Varios JOIN encadenados

Para unir más de dos tablas, se agrega un `JOIN ... ON` por cada tabla. Cada `ON` conecta la tabla nueva con alguna de las anteriores:

```sql
SELECT o.OrderID, c.CompanyName, p.ProductName, od.Quantity
FROM Orders o
INNER JOIN Customers c ON c.CustomerID = o.CustomerID
INNER JOIN OrderDetails od ON od.OrderID = o.OrderID
INNER JOIN Products p ON p.ProductID = od.ProductID
WHERE o.OrderID = 1;
```

> **Resumen para elegir.** Solo coincidencias: `INNER`. Todo lo de una tabla, con o sin pareja: `LEFT`. Qué le falta a una tabla respecto de otra: `LEFT` más `IS NULL`.
