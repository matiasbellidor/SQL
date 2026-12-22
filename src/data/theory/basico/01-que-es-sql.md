SQL (*Structured Query Language*, «lenguaje de consulta estructurado») es el lenguaje estándar para trabajar con bases de datos relacionales: guardar datos, consultarlos, modificarlos y organizarlos. Se pronuncia «ese-cu-ele», y en inglés también se escucha «sequel».

### Para qué sirve

Casi todo lo que hace una empresa deja datos en una base: ventas, clientes, stock, sueldos, visitas a una web. SQL es la forma de hacerles preguntas:

- ¿Cuánto vendimos en el último trimestre, por categoría?
- ¿Qué clientes compraron antes y dejaron de comprar?
- ¿En qué paso de la compra se nos va la gente?

Por eso es un requisito en puestos de análisis de datos, BI, finanzas, operaciones y tecnología. Las herramientas de tableros (Power BI, Looker Studio) y los lenguajes de análisis (Python, R) se conectan a bases que se consultan con SQL.

### Un poco de historia

- **1970:** Edgar F. Codd, investigador de IBM, publica el modelo relacional: los datos se organizan en tablas relacionadas entre sí.
- **Mediados de los 70:** en IBM, Donald Chamberlin y Raymond Boyce desarrollan el lenguaje SEQUEL para consultar esas tablas, que después pasó a llamarse SQL.
- **1986 y 1987:** SQL se estandariza (ANSI primero, ISO después). Desde entonces cada motor lo implementa con sus propias variantes.

### Cómo se ve una base relacional

Una base es un conjunto de **tablas**. Cada tabla tiene **columnas** (qué dato se guarda) y **filas** (un registro por cada elemento). Probá esta primera consulta con el botón **Probar**:

```sql
SELECT CompanyName, City, Country
FROM Customers
LIMIT 5;
```

### Qué tipos de sentencias existen

| Grupo | Para qué | Ejemplos |
|---|---|---|
| Consulta | Leer datos | `SELECT` |
| Manipulación de datos | Cambiar filas | `INSERT`, `UPDATE`, `DELETE` |
| Definición de datos | Crear o cambiar estructuras | `CREATE`, `ALTER`, `DROP` |
| Control de transacciones | Confirmar o deshacer cambios | `BEGIN`, `COMMIT`, `ROLLBACK` |

> **Un solo lenguaje, varios dialectos.** MySQL, PostgreSQL, SQL Server, Oracle y SQLite hablan el mismo SQL de base, pero cada uno agrega funciones propias. Esta app ejecuta SQLite, así que alguna función puede cambiar de nombre en otro motor. En el nivel 3 hay una sección sobre esas diferencias.
