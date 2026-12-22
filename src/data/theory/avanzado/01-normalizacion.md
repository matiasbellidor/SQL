### Cardinalidad, una vez más

La **cardinalidad** dice cuántos elementos de una tabla se relacionan con cuántos de otra. Se traduce a claves así:

| Relación | Cómo se implementa | Ejemplo en Northwind |
|---|---|---|
| 1 a N | Clave foránea en el lado «N» | `Orders.CustomerID` apunta a `Customers` |
| N a M | Tabla intermedia con las dos claves | `OrderDetails` une `Orders` y `Products` |
| 1 a 1 | Clave foránea única, o misma tabla | Empleado y su ficha |

### El problema: una tabla que repite todo

```sql
CREATE TABLE pedidos_planos (
  pedido_id INTEGER, cliente TEXT, email TEXT, ciudad TEXT, producto TEXT, precio REAL
);
INSERT INTO pedidos_planos VALUES
  (1, 'Ana Torres', 'ana@example.com', 'Cordoba', 'Café', 14.9),
  (2, 'Ana Torres', 'ana@example.com', 'Cordoba', 'Té', 9.75),
  (3, 'Luis Pardo', 'luis@example.com', 'Rosario', 'Café', 14.9);
SELECT * FROM pedidos_planos;
```

Los datos de Ana se repiten en cada pedido. Si cambia de email hay que modificar muchas filas, y si se olvida una, la base queda **inconsistente**. Esos problemas se llaman anomalías de actualización, de inserción y de borrado.

### Normalización: separar para no repetir

Normalizar es reorganizar las tablas siguiendo reglas llamadas **formas normales**:

1. **Primera forma normal (1FN):** cada celda guarda un solo valor (nada de listas como `'Café, Té'`) y cada fila se puede identificar.
2. **Segunda forma normal (2FN):** estando en 1FN, cada columna depende de **toda** la clave primaria, no de una parte. Importa cuando la clave tiene varias columnas.
3. **Tercera forma normal (3FN):** estando en 2FN, ninguna columna depende de otra columna que no sea la clave. El email depende del cliente, no del pedido, así que va a la tabla de clientes.

Resultado: una fila por cliente, y los pedidos solo guardan su `cliente_id`.

```sql
CREATE TABLE clientes AS
SELECT DISTINCT cliente, email, ciudad FROM (
  SELECT 'Ana Torres' AS cliente, 'ana@example.com' AS email, 'Cordoba' AS ciudad
  UNION ALL SELECT 'Ana Torres', 'ana@example.com', 'Cordoba'
  UNION ALL SELECT 'Luis Pardo', 'luis@example.com', 'Rosario'
);
SELECT * FROM clientes;
```

### El costo de normalizar

- **A favor:** menos duplicación, datos consistentes y cambios en un solo lugar.
- **En contra:** más tablas y más `JOIN` para volver a juntar la información.

Los sistemas transaccionales (ventas, pedidos) se normalizan. Los sistemas de análisis a veces se **desnormalizan** a propósito para leer más rápido. Es una decisión de diseño, no un error.
