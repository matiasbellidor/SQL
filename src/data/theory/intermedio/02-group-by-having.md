Una función de agregación sola resume toda la tabla. Con **`GROUP BY`** la calculás **por grupo**: una fila de resultado por cada valor distinto de la columna elegida.

### GROUP BY

```sql
SELECT CategoryID, COUNT(*) AS productos, ROUND(AVG(UnitPrice), 2) AS precio_promedio
FROM Products
GROUP BY CategoryID;
```

**Regla básica:** cada columna del `SELECT` tiene que estar en el `GROUP BY` o dentro de una función de agregación. SQLite es permisivo y a veces no avisa, pero en otros motores es un error, y si la columna no está agrupada el valor que muestra puede ser cualquiera del grupo.

### Agrupar por varias columnas

```sql
SELECT ShipCountry, ShipperID, COUNT(*) AS pedidos
FROM Orders
GROUP BY ShipCountry, ShipperID
ORDER BY ShipCountry, ShipperID;
```

Se forma un grupo por cada combinación distinta de las dos columnas.

### HAVING: filtrar los grupos

`WHERE` descarta filas **antes** de agrupar. `HAVING` descarta grupos **después** de calcular las agregaciones, así que es el único que puede usar `COUNT`, `SUM` o `AVG`:

```sql
SELECT CategoryID, COUNT(*) AS productos
FROM Products
GROUP BY CategoryID
HAVING COUNT(*) > 3;
```

### WHERE y HAVING en la misma consulta

```sql
SELECT ShipCountry, COUNT(*) AS pedidos
FROM Orders
WHERE ShippedDate IS NOT NULL
GROUP BY ShipCountry
HAVING COUNT(*) >= 30
ORDER BY pedidos DESC;
```

### El orden lógico de una consulta

SQL no ejecuta las cláusulas en el orden en que las escribís:

1. `FROM` (de dónde salen los datos)
2. `WHERE` (qué filas quedan)
3. `GROUP BY` (cómo se agrupan)
4. `HAVING` (qué grupos quedan)
5. `SELECT` (qué columnas se calculan, con sus alias)
6. `ORDER BY` (cómo se ordenan)
7. `LIMIT` (cuántas se devuelven)

Por eso `ORDER BY` puede usar un alias de `SELECT` pero `WHERE` no.
