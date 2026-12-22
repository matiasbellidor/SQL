Una **vista** (*view*) es una consulta guardada con un nombre. Se usa como si fuera una tabla, pero no almacena datos propios: cada vez que la consultás, SQL ejecuta el `SELECT` que la define.

### Crear y usar una vista

```sql
CREATE VIEW v_ventas_por_cliente AS
SELECT c.CustomerID,
       c.CompanyName,
       COUNT(DISTINCT o.OrderID) AS pedidos,
       ROUND(SUM(od.Quantity * od.UnitPrice * (1 - od.Discount)), 2) AS facturacion
FROM Customers c
INNER JOIN Orders o ON o.CustomerID = c.CustomerID
INNER JOIN OrderDetails od ON od.OrderID = o.OrderID
GROUP BY c.CustomerID, c.CompanyName;

SELECT CompanyName, facturacion
FROM v_ventas_por_cliente
WHERE pedidos >= 15
ORDER BY facturacion DESC;
```

La consulta compleja (tres tablas, agrupación, cálculo) quedó escondida detrás de `v_ventas_por_cliente`. Cualquiera la usa con un `SELECT` simple.

### Para qué sirven

- **Reutilizar:** el cálculo se escribe una vez y se usa en muchas consultas.
- **Simplificar:** el equipo comercial consulta una vista sin entender los JOIN.
- **Proteger:** una vista puede exponer solo algunas columnas. Por ejemplo, `Employees` sin la columna `Salary`.

```sql
CREATE VIEW v_empleados_publico AS
SELECT EmployeeID, FirstName, LastName, Title, Department
FROM Employees;

SELECT * FROM v_empleados_publico LIMIT 5;
```

### Borrar o reemplazar

```sql
CREATE VIEW v_temporal AS SELECT 1 AS uno;
DROP VIEW v_temporal;
```

`DROP VIEW` borra la vista, **no** las tablas de las que lee.

### Límites a tener en cuenta

- Una vista **no guarda** el resultado: si la consulta de adentro es lenta, la vista también.
- Las **vistas materializadas** (que sí guardan el resultado y se refrescan) existen en PostgreSQL y Oracle, pero no en SQLite.
- Si cambia la tabla de origen (por ejemplo, se renombra una columna), la vista puede dejar de funcionar.
- En SQLite las vistas son de solo lectura: no se puede hacer `INSERT` ni `UPDATE` sobre ellas sin usar triggers.
