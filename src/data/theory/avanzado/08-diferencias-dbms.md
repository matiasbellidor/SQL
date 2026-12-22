El SQL base (`SELECT`, `WHERE`, `JOIN`, `GROUP BY`) funciona casi igual en todos los motores. Lo que cambia son las **funciones**, algunos **tipos de datos** y ciertas **extensiones**. Esta app ejecuta SQLite; en un trabajo vas a encontrar, sobre todo, MySQL, PostgreSQL, SQL Server y Oracle.

### Qué cambia entre motores

| Tema | SQLite | MySQL | PostgreSQL | SQL Server | Oracle |
|---|---|---|---|---|---|
| Limitar filas | `LIMIT n` | `LIMIT n` | `LIMIT n` | `TOP n` | `FETCH FIRST n ROWS ONLY` |
| Unir textos | `a \|\| b` | `CONCAT(a, b)` | `a \|\| b` | `a + b` o `CONCAT` | `a \|\| b` |
| Fecha de hoy | `date('now')` | `CURDATE()` | `CURRENT_DATE` | `GETDATE()` | `SYSDATE` |
| Número automático | `INTEGER PRIMARY KEY` | `AUTO_INCREMENT` | `IDENTITY` o `SERIAL` | `IDENTITY(1,1)` | `IDENTITY` |
| Procedimientos | No | Sí | Sí | Sí | Sí (PL/SQL) |

### Un mismo pedido, tres sintaxis

Los 5 productos más caros:

```sql
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC
LIMIT 5;
```

En SQL Server:

```sqlx
SELECT TOP 5 ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC;
```

En Oracle (y también en PostgreSQL, como alternativa estándar):

```sqlx
SELECT ProductName, UnitPrice
FROM Products
ORDER BY UnitPrice DESC
FETCH FIRST 5 ROWS ONLY;
```

### Otras diferencias que conviene conocer

- **Mayúsculas y minúsculas en texto:** en SQLite `=` distingue mayúsculas; en MySQL, por defecto, no. Revisá el comportamiento de cada motor antes de comparar textos.
- **Tipos de datos:** SQLite es flexible con los tipos. PostgreSQL y SQL Server son estrictos y tienen `DATE`, `TIMESTAMP`, `BOOLEAN` o `DECIMAL(p, s)` reales.
- **`FULL JOIN`:** no existe en MySQL. En SQLite está disponible desde la versión 3.39.
- **Concurrencia:** SQLite permite un solo escritor a la vez; los demás manejan muchas escrituras simultáneas.
- **Dónde corren:** SQLite es un archivo dentro de la aplicación. Los demás son servidores a los que se conectan los clientes.

### Cómo elegir

| Necesitás… | Suele ser |
|---|---|
| Una base embebida, local o para prototipar | SQLite |
| Una base de código abierto para web | MySQL o PostgreSQL |
| Funciones avanzadas y análisis | PostgreSQL |
| Un entorno corporativo con el ecosistema de Microsoft | SQL Server |
| Una gran empresa con sistemas heredados | Oracle |

### Qué hacer cuando cambiás de motor

1. Lo básico lo escribís igual.
2. Buscá la equivalencia de las funciones que usás (fechas, textos, limitar filas).
3. Revisá los tipos de datos y cómo se numeran las claves.
4. Probá siempre las consultas críticas en el motor de destino.
