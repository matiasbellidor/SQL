En una subconsulta común, la consulta de adentro se calcula una sola vez. En una **subconsulta correlacionada**, la de adentro **depende de la fila de la de afuera** y se vuelve a evaluar para cada una.

### Ejemplo: más caro que el promedio de su categoría

```sql
SELECT p.ProductName, p.CategoryID, p.UnitPrice
FROM Products p
WHERE p.UnitPrice > (
  SELECT AVG(p2.UnitPrice)
  FROM Products p2
  WHERE p2.CategoryID = p.CategoryID
)
ORDER BY p.CategoryID, p.UnitPrice DESC;
```

La condición `p2.CategoryID = p.CategoryID` es lo que la correlaciona: para cada producto, el promedio se calcula solo con su categoría. Para esto sirven los alias (`p` y `p2`): distinguen la tabla de afuera de la de adentro.

### EXISTS y NOT EXISTS

`EXISTS` devuelve verdadero si la subconsulta encuentra **al menos una fila**. No importa qué columnas tenga: por convención se escribe `SELECT 1`.

Clientes que hicieron algún pedido:

```sql
SELECT c.CompanyName
FROM Customers c
WHERE EXISTS (
  SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID
);
```

Clientes que **nunca** compraron:

```sql
SELECT c.CompanyName
FROM Customers c
WHERE NOT EXISTS (
  SELECT 1 FROM Orders o WHERE o.CustomerID = c.CustomerID
);
```

### EXISTS contra IN

- Dan el mismo resultado en la mayoría de los casos.
- `NOT EXISTS` es más seguro que `NOT IN` cuando puede haber NULL.
- `EXISTS` se detiene al encontrar la primera fila, así que suele ser eficiente con tablas grandes.

### Cuándo conviene un JOIN en su lugar

Una subconsulta correlacionada se ejecuta fila por fila. Si la tabla es grande, a veces un `JOIN` con `GROUP BY` hace el mismo trabajo más rápido. Para empezar, elegí la forma que mejor se lea; optimizar viene después de medir.
