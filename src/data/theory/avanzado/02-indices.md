Un **índice** es una estructura auxiliar que permite encontrar filas sin recorrer toda la tabla, igual que el índice de un libro te lleva a la página sin leer todo desde el principio.

### Sin índice: la base recorre todo

`EXPLAIN QUERY PLAN` muestra cómo piensa ejecutar SQLite una consulta:

```sql
EXPLAIN QUERY PLAN
SELECT * FROM Orders WHERE CustomerID = 5;
```

`SCAN Orders` significa que lee la tabla entera, fila por fila. Con 330 pedidos es instantáneo; con 50 millones, no.

### Con índice: va directo

```sql
CREATE INDEX idx_orders_customer ON Orders (CustomerID);

EXPLAIN QUERY PLAN
SELECT * FROM Orders WHERE CustomerID = 5;
```

Ahora el plan dice `SEARCH Orders USING INDEX idx_orders_customer`: salta directo a las filas del cliente 5.

### Qué indexar

- Columnas que se usan seguido en `WHERE`.
- Columnas de unión (`JOIN ... ON`), sobre todo claves foráneas.
- Columnas de `ORDER BY` o `GROUP BY` en consultas frecuentes.

Las claves primarias ya vienen indexadas.

### Índices compuestos y únicos

```sql
CREATE INDEX idx_orders_pais_fecha ON Orders (ShipCountry, OrderDate);
CREATE UNIQUE INDEX idx_customers_nombre ON Customers (CompanyName);

SELECT name, tbl_name FROM sqlite_master WHERE type = 'index' ORDER BY name;
```

- Un índice **compuesto** sirve para consultas que filtran por la primera columna, o por ambas. El orden de las columnas importa.
- Un índice **único** además impide valores repetidos.

### El costo oculto

| A favor | En contra |
|---|---|
| Lecturas mucho más rápidas | Ocupa espacio en disco |
| Acelera `JOIN` y `ORDER BY` | Cada `INSERT`, `UPDATE` y `DELETE` tiene que actualizar el índice |

Por eso **no se indexa todo**. Se indexa lo que las consultas reales necesitan, y se verifica con el plan de ejecución que el índice efectivamente se use. Un filtro con `LIKE '%texto'` (comodín al principio), o una función aplicada a la columna, suele impedir que se use el índice.

### Borrar un índice

```sql
CREATE INDEX idx_prueba ON Products (ProductName);
DROP INDEX idx_prueba;
```
