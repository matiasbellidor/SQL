### BETWEEN: un rango

`BETWEEN a AND b` incluye los dos extremos. Funciona con números, fechas y textos.

```sql
SELECT ProductName, UnitPrice
FROM Products
WHERE UnitPrice BETWEEN 10 AND 20;
```

Es lo mismo que `UnitPrice >= 10 AND UnitPrice <= 20`. Con `NOT BETWEEN` se piden los valores fuera del rango.

### LIKE: buscar por patrón

Dos comodines:

- `%` reemplaza **cualquier cantidad** de caracteres (incluso ninguno).
- `_` reemplaza **un solo** carácter.

```sql
SELECT ProductName FROM Products WHERE ProductName LIKE 'Vino%';
```

```sql
SELECT CompanyName FROM Customers WHERE CompanyName LIKE '%Mercado%';
```

| Patrón | Encuentra |
|---|---|
| `'Q%'` | Empieza con Q |
| `'%SA'` | Termina con SA |
| `'%oro%'` | Contiene «oro» en cualquier parte |
| `'_ino'` | Cuatro letras que terminan en «ino» |

En SQLite, `LIKE` no distingue mayúsculas de minúsculas para las letras del alfabeto inglés. En otros motores sí, y a veces se usa `ILIKE`.

### IN y NOT IN: una lista de valores

`IN` reemplaza una cadena de `OR` y se lee mucho mejor:

```sql
SELECT CompanyName, Country
FROM Customers
WHERE Country IN ('Germany', 'France', 'Italy');
```

```sql
SELECT ProductName, CategoryID
FROM Products
WHERE CategoryID NOT IN (1, 2, 3);
```

### NULL: el dato que falta

`NULL` significa «sin dato» o «desconocido». No es cero ni texto vacío, y **no es igual a nada**, ni siquiera a otro NULL. Por eso `Region = NULL` nunca devuelve filas. Se pregunta con `IS NULL` e `IS NOT NULL`:

```sql
SELECT CompanyName, Country
FROM Customers
WHERE Region IS NULL;
```

```sql
SELECT CompanyName, HomePage
FROM Suppliers
WHERE HomePage IS NOT NULL;
```

> **Regla de oro.** Cualquier comparación con NULL (`=`, `<>`, `>`) da «desconocido» y la fila se descarta. Tenelo presente cuando una columna pueda estar vacía: `Country <> 'Germany'` deja afuera a los clientes sin país.
