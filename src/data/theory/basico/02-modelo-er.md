Antes de crear tablas hay que diseñar qué datos se guardan y cómo se relacionan. El **modelo entidad-relación (ER)** es el dibujo que se hace primero. El curso usa la notación de Chen.

### Los tres elementos

- **Entidad** (rectángulo): una «cosa» de la que guardamos datos. Ejemplos: Cliente, Producto, Pedido.
- **Atributo** (óvalo): una característica de la entidad. Ejemplos: nombre, ciudad, precio.
- **Relación** (rombo): cómo se vinculan dos entidades. Ejemplo: un cliente *hace* pedidos.

```text
[Cliente] ----(1)----<hace>----(N)---- [Pedido]
   |                                      |
 (nombre, ciudad)                    (fecha, total)
```

### Cardinalidad: cuántos con cuántos

| Tipo | Se lee | Ejemplo |
|---|---|---|
| 1 a 1 | Un elemento se relaciona con uno solo | Empleado y su credencial |
| 1 a N | Un elemento se relaciona con muchos | Un cliente hace muchos pedidos |
| N a M | Muchos con muchos | Un pedido tiene muchos productos y un producto está en muchos pedidos |

### Del dibujo a las tablas

1. Cada **entidad** se vuelve una **tabla**.
2. Cada **atributo** se vuelve una **columna**.
3. En una relación **1 a N**, la tabla del lado «N» guarda la clave del lado «1» (la clave foránea).
4. Una relación **N a M** necesita una **tabla intermedia** con las claves de las dos entidades.

En Northwind, `Products` guarda `CategoryID`, la clave foránea que apunta a su categoría (relación 1 a N):

```sql
SELECT ProductID, ProductName, CategoryID
FROM Products
LIMIT 5;
```

> **Practicá.** En la pestaña Práctica hay quizzes cortos sobre claves y modelo ER para fijar estos conceptos.
