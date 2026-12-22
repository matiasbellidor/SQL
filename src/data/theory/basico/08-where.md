### WHERE: elegir qué filas

`WHERE` filtra las filas **antes** de mostrarlas. Solo quedan las que cumplen la condición.

```sql
SELECT ProductName, UnitPrice
FROM Products
WHERE UnitPrice > 20;
```

### Operadores de comparación

| Operador | Significa |
|---|---|
| `=` | Igual (un solo signo) |
| `<>` o `!=` | Distinto |
| `>` `>=` | Mayor, mayor o igual |
| `<` `<=` | Menor, menor o igual |

Los textos van entre **comillas simples**. Las comparaciones de texto con `=` distinguen mayúsculas de minúsculas:

```sql
SELECT CompanyName, City
FROM Customers
WHERE Country = 'Spain';
```

### AND, OR y NOT

- `AND`: se tienen que cumplir las dos condiciones.
- `OR`: alcanza con una.
- `NOT`: invierte la condición.

```sql
SELECT ProductName, UnitPrice, Discontinued
FROM Products
WHERE Discontinued = 0 AND UnitPrice < 5;
```

```sql
SELECT ProductName, CategoryID, UnitsInStock
FROM Products
WHERE CategoryID = 3 OR UnitsInStock = 0;
```

### Paréntesis: la prioridad importa

`AND` se evalúa antes que `OR`. Estas dos consultas **no** devuelven lo mismo:

```sql
SELECT ProductName, CategoryID, UnitPrice
FROM Products
WHERE CategoryID = 1 OR CategoryID = 2 AND UnitPrice > 20;
```

```sql
SELECT ProductName, CategoryID, UnitPrice
FROM Products
WHERE (CategoryID = 1 OR CategoryID = 2) AND UnitPrice > 20;
```

La segunda es lo que casi siempre se quiere decir. Ante la duda, usá paréntesis.

### Distinto (`<>`) contra NOT

```sql
SELECT CompanyName, Country
FROM Customers
WHERE Country <> 'Germany';
```

Es equivalente a `WHERE NOT Country = 'Germany'`. En los dos casos, las filas donde `Country` es NULL **no** aparecen: comparar con NULL nunca da verdadero. Eso se resuelve en la próxima sección.
