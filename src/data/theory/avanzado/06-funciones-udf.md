Una **función definida por el usuario** (UDF, *user-defined function*) es una función propia que se puede llamar dentro de una consulta, como `ROUND` o `UPPER`. Sirve para encapsular un cálculo que se repite, por ejemplo agregar el IVA a un precio.

### Cómo se crean en cada motor

Cada motor tiene su sintaxis. Todas definen un nombre, parámetros, tipo de retorno y el cálculo.

MySQL:

```sqlx
CREATE FUNCTION con_iva(precio DECIMAL(10,2)) RETURNS DECIMAL(10,2) DETERMINISTIC
RETURN ROUND(precio * 1.21, 2);
```

PostgreSQL:

```sqlx
CREATE FUNCTION con_iva(precio numeric) RETURNS numeric AS $$
  SELECT ROUND(precio * 1.21, 2);
$$ LANGUAGE SQL;
```

SQL Server:

```sqlx
CREATE FUNCTION dbo.con_iva (@precio DECIMAL(10,2))
RETURNS DECIMAL(10,2)
AS
BEGIN
  RETURN ROUND(@precio * 1.21, 2);
END;
```

Después se usan en cualquier `SELECT`: `SELECT ProductName, con_iva(UnitPrice) FROM Products;`.

### SQLite: funciones registradas desde el lenguaje anfitrión

SQLite **no tiene `CREATE FUNCTION`**. Las funciones propias se escriben en el lenguaje de la aplicación (C, Python, JavaScript...) y se **registran** en la conexión. Esta app lo hace con sql.js, la biblioteca que corre SQLite en el navegador:

```js
db.create_function('iva', (valor) =>
  valor === null ? null : Math.round(valor * 1.21 * 100) / 100
);
```

Esa función ya está registrada en el laboratorio. Probala:

```sql
SELECT ProductName,
       UnitPrice,
       iva(UnitPrice) AS precio_con_iva
FROM Products
ORDER BY UnitPrice DESC
LIMIT 5;
```

### Funciones de agregación y de tabla

- **Escalares:** reciben valores y devuelven uno (`con_iva`). Son las más comunes.
- **De agregación:** resumen un grupo de filas (`SUM`, `AVG`). Se pueden definir en algunos motores.
- **De tabla:** devuelven un conjunto de filas y se usan en el `FROM`. PostgreSQL y SQL Server las soportan.

### Cuándo conviene una UDF (y cuándo no)

- **Sí:** una regla de cálculo que se repite en muchos informes y tiene que ser idéntica en todos.
- **Con cuidado:** una UDF que se ejecuta fila por fila sobre millones de filas puede ser lenta, y a veces impide que el motor use un índice.
- **No:** lógica que cambia seguido o que es propia de una sola aplicación. Ahí es mejor tenerla en el código de la aplicación.
