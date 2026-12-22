### SELECT: leer datos

`SELECT` pide columnas y `FROM` indica de qué tabla. Una consulta (*query*) siempre termina con punto y coma.

```sql
SELECT * FROM Suppliers;
```

El asterisco (`*`) significa «todas las columnas». Sirve para explorar, pero en consultas reales conviene nombrar las que necesitás:

```sql
SELECT CompanyName, City, Country
FROM Suppliers;
```

### Alias con AS

Un **alias** renombra una columna en el resultado, sin tocar la tabla. Mejora los reportes y es obligatorio para dar nombre a las columnas calculadas:

```sql
SELECT ProductName AS producto,
       UnitPrice AS precio,
       UnitPrice * UnitsInStock AS valor_stock
FROM Products;
```

### DISTINCT: sin repetidos

```sql
SELECT DISTINCT Country
FROM Customers;
```

### INSERT: agregar registros

```sql
INSERT INTO Customers (CustomerID, CompanyName, Country)
VALUES (31, 'Andes Digital SRL', 'Argentina');

SELECT * FROM Customers WHERE CustomerID = 31;
```

- Nombrá siempre las columnas: el `INSERT` sigue funcionando si la tabla gana columnas nuevas.
- Las columnas que no mencionás quedan en `NULL` (o en su valor `DEFAULT`).
- Podés insertar varias filas con una sola sentencia, separando los grupos con comas.

### UPDATE y DELETE (con cuidado)

```sql
UPDATE Products
SET UnitPrice = UnitPrice * 1.10
WHERE CategoryID = 1;

SELECT ProductName, UnitPrice FROM Products WHERE CategoryID = 1;
```

> **Ojo con el `WHERE`.** Un `UPDATE` o un `DELETE` sin `WHERE` afecta a **todas** las filas de la tabla. Antes de modificar, escribí el mismo `WHERE` en un `SELECT` y revisá qué filas toca.
