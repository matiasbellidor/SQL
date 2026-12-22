Las **funciones de agregación** resumen muchas filas en un solo valor. Son la base de cualquier métrica: totales, promedios, conteos.

| Función | Devuelve |
|---|---|
| `COUNT(*)` | Cantidad de filas |
| `COUNT(columna)` | Cantidad de filas con dato (ignora NULL) |
| `COUNT(DISTINCT columna)` | Cantidad de valores distintos |
| `SUM(columna)` | Suma |
| `AVG(columna)` | Promedio |
| `MIN(columna)` / `MAX(columna)` | Valor mínimo y máximo |

### Un ejemplo con varias a la vez

```sql
SELECT COUNT(*) AS lineas,
       SUM(Quantity) AS unidades,
       ROUND(AVG(UnitPrice), 2) AS precio_promedio,
       MAX(Quantity) AS maxima_cantidad
FROM OrderDetails;
```

### Agregación sobre filtros

`WHERE` se aplica **antes** de agregar, así que podés calcular una métrica solo sobre las filas que te interesan:

```sql
SELECT COUNT(*) AS pedidos_sin_enviar
FROM Orders
WHERE ShippedDate IS NULL;
```

### COUNT(*) contra COUNT(columna)

Las funciones de agregación ignoran los NULL, salvo `COUNT(*)`. Esa diferencia sirve para medir datos faltantes:

```sql
SELECT COUNT(*) AS clientes,
       COUNT(Region) AS con_region,
       COUNT(*) - COUNT(Region) AS sin_region
FROM Customers;
```

### Contar sin repetir

```sql
SELECT COUNT(DISTINCT CustomerID) AS clientes_que_compraron
FROM Orders;
```

### Comentarios

Los comentarios no se ejecutan: documentan lo que hace una consulta.

```sql
-- Comentario de una línea
SELECT COUNT(*) AS total /* comentario en medio de la línea */
FROM Products;
```

> **Ojo con el promedio.** `AVG` ignora los NULL: promedia solo las filas con dato. Si querés tratar los NULL como cero, usá `AVG(COALESCE(columna, 0))`.
