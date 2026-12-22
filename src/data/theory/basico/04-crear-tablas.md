Una base guarda sus datos en **tablas**. Cada tabla tiene **campos** (columnas, con un nombre y un tipo) y **registros** (filas). Antes de guardar nada hay que definir la estructura con `CREATE TABLE`.

### Crear una tabla

```sql
CREATE TABLE Tareas (
  TareaID INTEGER PRIMARY KEY,
  Titulo  TEXT NOT NULL,
  Hecha   INTEGER DEFAULT 0
);

INSERT INTO Tareas (Titulo) VALUES ('Aprender SQL');

SELECT * FROM Tareas;
```

Cada columna lleva: **nombre**, **tipo** y, si hace falta, **restricciones**.

### Tipos de datos en SQLite

| Tipo | Guarda | Ejemplo |
|---|---|---|
| `INTEGER` | Números enteros | `42` |
| `REAL` | Números con decimales | `19.99` |
| `TEXT` | Texto | `'Madrid'` |
| `BLOB` | Datos binarios | Una imagen |
| `NUMERIC` | Números, con conversión automática | Importes |

SQLite es flexible con los tipos. Otros motores (MySQL, PostgreSQL) son más estrictos y tienen más tipos, como `VARCHAR(100)` o `DATE`.

### Restricciones más usadas

- `PRIMARY KEY`: identifica cada fila de forma única.
- `NOT NULL`: la columna no puede quedar vacía.
- `DEFAULT valor`: valor que se usa si no se indica otro.
- `UNIQUE`: no admite valores repetidos.
- `CHECK (condición)`: obliga a cumplir una regla, por ejemplo `CHECK (Precio >= 0)`.

### Identificadores: cómo nombrar tablas y columnas

- Sin espacios ni tildes: `NombreCliente` o `nombre_cliente`.
- SQL no distingue mayúsculas de minúsculas en los nombres: `customers` y `Customers` son la misma tabla.
- Si un nombre tiene espacios o es una palabra reservada, se encierra entre comillas dobles: `"Fecha de alta"`.
- Elegí una convención y mantenela: ayuda a leer consultas ajenas (y las tuyas dentro de seis meses).

### Borrar una tabla

`DROP TABLE nombre;` elimina la tabla **con todos sus datos**. En una base real no hay vuelta atrás, así que se usa con mucho cuidado.
