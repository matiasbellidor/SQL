Una **subconsulta** es un `SELECT` dentro de otro `SELECT`, escrito entre paréntesis. Sirve para responder preguntas en dos pasos: primero se calcula algo y después se usa ese resultado.

### Subconsulta escalar: devuelve un solo valor

Se puede usar donde iría un número:

```sql
SELECT ProductName, UnitPrice
FROM Products
WHERE UnitPrice > (SELECT AVG(UnitPrice) FROM Products)
ORDER BY UnitPrice DESC;
```

### Subconsulta de lista: con IN y NOT IN

Devuelve una columna de valores:

```sql
SELECT CompanyName, Country
FROM Customers
WHERE CustomerID IN (
  SELECT CustomerID
  FROM Orders
  WHERE OrderDate >= '2026-12-01'
);
```

Con `NOT IN` se obtiene lo contrario: clientes que **no** compraron en ese período.

> **Trampa de `NOT IN`.** Si la lista de la subconsulta contiene aunque sea un NULL, `NOT IN` no devuelve ninguna fila. Con columnas que puedan ser NULL, preferí `NOT EXISTS` (se explica en la siguiente sección).

### Subconsulta en FROM: una tabla temporal

Una subconsulta en el `FROM` actúa como una tabla con alias. Es útil para agregar dos veces:

```sql
SELECT ROUND(AVG(pedidos_por_cliente), 2) AS promedio_de_pedidos
FROM (
  SELECT CustomerID, COUNT(*) AS pedidos_por_cliente
  FROM Orders
  GROUP BY CustomerID
) AS por_cliente;
```

### Subconsulta en SELECT: una columna calculada

```sql
SELECT CompanyName,
       (SELECT COUNT(*) FROM Orders o WHERE o.CustomerID = c.CustomerID) AS pedidos
FROM Customers c
ORDER BY pedidos DESC
LIMIT 5;
```

Esta última es **correlacionada**: usa `c.CustomerID` de la consulta de afuera. Es el tema de la próxima sección.

### Cómo pensar una subconsulta

1. Escribí la consulta interna sola y comprobá que devuelva lo esperado.
2. Pegala entre paréntesis dentro de la externa.
3. Si la interna devuelve un valor, comparala con `=`, `>`, `<`. Si devuelve una lista, usá `IN`.
