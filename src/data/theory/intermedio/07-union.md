Un `JOIN` agrega **columnas** de otra tabla. **`UNION`** hace otra cosa: apila las **filas** de dos consultas, una debajo de la otra.

### Las reglas

- Las dos consultas tienen que devolver la **misma cantidad de columnas**.
- Las columnas se emparejan **por posición**, y deberían tener tipos compatibles.
- Los nombres de columna del resultado salen de la **primera** consulta.
- `ORDER BY` va una sola vez, al final, y aplica al resultado completo.

### UNION: sin repetidos

```sql
SELECT Country AS pais FROM Customers
UNION
SELECT Country FROM Suppliers
ORDER BY pais;
```

Muestra cada país una sola vez, aunque aparezca varias veces en las dos tablas. Para eliminar repetidos, SQL tiene que ordenar o comparar todas las filas.

### UNION ALL: con todos los repetidos

`UNION ALL` no elimina nada: apila todo. Es más rápido, y es la opción correcta cuando sabés que no hay duplicados o cuando los querés conservar.

```sql
SELECT CompanyName, 'Cliente' AS tipo FROM Customers
UNION ALL
SELECT CompanyName, 'Proveedor' FROM Suppliers
ORDER BY tipo, CompanyName
LIMIT 10;
```

Una columna con un texto fijo (`'Cliente' AS tipo`) deja registrado de qué consulta viene cada fila.

### UNION contra JOIN

| Querés… | Usá |
|---|---|
| Sumar columnas de otra tabla relacionada | `JOIN` |
| Apilar filas de tablas con la misma estructura | `UNION` o `UNION ALL` |

### INTERSECT y EXCEPT

SQLite también ofrece:

- `INTERSECT`: filas que están en **las dos** consultas.
- `EXCEPT`: filas de la primera que **no** están en la segunda.

```sql
SELECT Country FROM Customers
INTERSECT
SELECT Country FROM Suppliers
ORDER BY Country;
```

Países donde hay clientes **y** proveedores.
