### Procedimientos almacenados

Un **procedimiento almacenado** (*stored procedure*) es un conjunto de sentencias SQL con nombre, guardado dentro del servidor de la base de datos. Se ejecuta con una orden (`CALL` o `EXEC`), puede recibir **parámetros** y puede incluir lógica: condiciones, variables y bucles.

Para qué se usan:

- Reutilizar lógica de negocio compleja en un solo lugar.
- Reducir el tráfico entre la aplicación y la base: se envía una orden, no veinte sentencias.
- Controlar permisos: una persona puede ejecutar el procedimiento sin tener acceso directo a las tablas.

> **SQLite no tiene procedimientos almacenados.** Por eso estos ejemplos no se pueden ejecutar acá: se muestran para que reconozcas la sintaxis en otros motores. En SQLite, la lógica va en la aplicación o en triggers.

MySQL:

```sqlx
DELIMITER //
CREATE PROCEDURE pedidos_de_cliente(IN p_cliente INT)
BEGIN
  SELECT OrderID, OrderDate
  FROM Orders
  WHERE CustomerID = p_cliente;
END //
DELIMITER ;

CALL pedidos_de_cliente(5);
```

SQL Server:

```sqlx
CREATE PROCEDURE pedidos_de_cliente @cliente INT
AS
BEGIN
  SELECT OrderID, OrderDate
  FROM Orders
  WHERE CustomerID = @cliente;
END;
GO

EXEC pedidos_de_cliente @cliente = 5;
```

PostgreSQL usa `CREATE PROCEDURE` y `CREATE FUNCTION`, con su lenguaje procedural PL/pgSQL. Oracle usa PL/SQL.

### Triggers: automatizar reacciones

Un **trigger** (disparador) es código que la base ejecuta **sola** cuando ocurre un evento (`INSERT`, `UPDATE` o `DELETE`) sobre una tabla. SQLite sí los soporta.

Caso clásico: registrar un historial cada vez que cambia un precio.

```sql
CREATE TABLE PriceAudit (
  AuditID INTEGER PRIMARY KEY AUTOINCREMENT,
  ProductID INTEGER, OldPrice REAL, NewPrice REAL
);

CREATE TRIGGER trg_audit_precio
AFTER UPDATE OF UnitPrice ON Products
BEGIN
  INSERT INTO PriceAudit (ProductID, OldPrice, NewPrice)
  VALUES (OLD.ProductID, OLD.UnitPrice, NEW.UnitPrice);
END;

UPDATE Products SET UnitPrice = 26 WHERE ProductID = 1;
SELECT * FROM PriceAudit;
```

- `AFTER` o `BEFORE` indica cuándo se dispara respecto del cambio.
- `OLD` es la fila antes del cambio y `NEW` la fila después.
- No se llama a mano: ocurre en cada `UPDATE` de precio, desde cualquier aplicación.

### Cuidado con los triggers

Hacen que pasen cosas «invisibles». Un exceso de triggers vuelve difícil entender qué hace una simple sentencia. Usalos para auditoría y reglas de integridad, no para toda la lógica del negocio.
