### ORDER BY: ordenar el resultado

Sin `ORDER BY`, SQL no garantiza ningún orden: el resultado puede salir distinto de una ejecución a otra. Para fijarlo, `ORDER BY` va al final de la consulta.

```sql
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice;
```

- `ASC` ordena de menor a mayor (es el valor por defecto).
- `DESC` ordena de mayor a menor.

```sql
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC;
```

### Ordenar por varias columnas

El segundo criterio solo desempata cuando el primero es igual. Cada columna lleva su propia dirección:

```sql
SELECT CompanyName, Country, City
FROM Customers
ORDER BY Country ASC, City DESC;
```

También se puede ordenar por el alias de una columna o por su posición (`ORDER BY 2`), aunque el nombre es más claro.

### LIMIT: quedarse con las primeras filas

`LIMIT n` corta el resultado en n filas. Casi siempre se usa junto con `ORDER BY`, porque «los primeros» solo tiene sentido con un orden definido.

```sql
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC
LIMIT 5;
```

### OFFSET: saltar filas

`OFFSET n` salta las primeras n filas. Con `LIMIT` arma la **paginación**: página 2 de 5 filas es `LIMIT 5 OFFSET 5`.

```sql
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC
LIMIT 3 OFFSET 3;
```

> **Orden de las cláusulas.** Siempre se escriben así: `SELECT`, `FROM`, `WHERE`, `GROUP BY`, `HAVING`, `ORDER BY`, `LIMIT`. Si las mezclás, SQL devuelve un error de sintaxis.
