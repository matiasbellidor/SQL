Esta sección no está en el curso de Dalto: reúne herramientas que se usan todos los días en los retos corporativos.

### Fechas en SQLite

SQLite no tiene un tipo `DATE`: guarda las fechas como texto en formato `AAAA-MM-DD`. Ese formato se ordena y se compara bien con `<`, `>` y `BETWEEN`.

```sql
SELECT COUNT(*) AS pedidos_del_ultimo_trimestre
FROM Orders
WHERE OrderDate BETWEEN '2026-10-01' AND '2026-12-31';
```

`strftime(formato, fecha)` extrae partes de una fecha:

| Formato | Devuelve |
|---|---|
| `'%Y'` | Año (`2026`) |
| `'%m'` | Mes (`07`) |
| `'%Y-%m'` | Año y mes (`2026-07`) |
| `'%w'` | Día de la semana (0 es domingo) |

```sql
SELECT strftime('%Y-%m', OrderDate) AS mes, COUNT(*) AS pedidos
FROM Orders
GROUP BY mes
ORDER BY mes;
```

`julianday(fecha)` convierte una fecha en un número, y la diferencia entre dos da **días**:

```sql
SELECT OrderID,
       CAST(julianday(ShippedDate) - julianday(OrderDate) AS INTEGER) AS dias_hasta_envio
FROM Orders
WHERE ShippedDate IS NOT NULL
ORDER BY dias_hasta_envio DESC, OrderID
LIMIT 5;
```

### ROUND y CAST

- `ROUND(valor, 2)` redondea a 2 decimales.
- `CAST(valor AS INTEGER)` convierte el tipo. Útil cuando una división entera da 0 y querías decimales: multiplicá por `100.0` antes de dividir.

### CASE: condiciones dentro de la consulta

`CASE` es el «si… entonces… si no…» de SQL. Sirve para categorizar:

```sql
SELECT ProductName,
       UnitPrice,
       CASE
         WHEN UnitPrice < 5 THEN 'Económico'
         WHEN UnitPrice < 20 THEN 'Medio'
         ELSE 'Premium'
       END AS segmento
FROM Products
ORDER BY UnitPrice;
```

También permite **agregación condicional**: contar o sumar solo lo que cumple una condición, todo en una sola consulta.

```sql
SELECT COUNT(*) AS pedidos,
       SUM(CASE WHEN ShippedDate IS NULL THEN 1 ELSE 0 END) AS sin_enviar,
       SUM(CASE WHEN ShippedDate > RequiredDate THEN 1 ELSE 0 END) AS enviados_tarde
FROM Orders;
```

### COALESCE: reemplazar NULL

`COALESCE(a, b)` devuelve el primer valor que no sea NULL:

```sql
SELECT CompanyName, COALESCE(Region, 'Sin región') AS region
FROM Customers
LIMIT 6;
```
