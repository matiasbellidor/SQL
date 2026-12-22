Una **transacción** es un grupo de sentencias que se tratan como una sola unidad: o se aplican **todas**, o no se aplica **ninguna**. Es lo que evita que una transferencia bancaria descuente de una cuenta sin acreditar en la otra.

### Las propiedades ACID

| Letra | Propiedad | Qué garantiza |
|---|---|---|
| A | Atomicidad | Todo o nada |
| C | Consistencia | La base pasa de un estado válido a otro válido |
| I | Aislamiento | Las transacciones simultáneas no se pisan entre sí |
| D | Durabilidad | Lo confirmado sobrevive a un corte de energía |

### BEGIN, COMMIT y ROLLBACK

- `BEGIN` abre la transacción.
- `COMMIT` confirma: los cambios pasan a ser definitivos.
- `ROLLBACK` descarta todo lo hecho desde el `BEGIN`.

```sql
CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance REAL);
INSERT INTO accounts VALUES (1, 'Cuenta operativa', 1000), (2, 'Proveedor Andina', 200);

BEGIN;
UPDATE accounts SET balance = balance - 300 WHERE id = 1;
UPDATE accounts SET balance = balance + 300 WHERE id = 2;
COMMIT;

SELECT * FROM accounts;
```

### Deshacer con ROLLBACK

```sql
CREATE TABLE accounts (id INTEGER PRIMARY KEY, owner TEXT, balance REAL);
INSERT INTO accounts VALUES (1, 'Cuenta operativa', 1000);

BEGIN;
UPDATE accounts SET balance = 0 WHERE id = 1;
SELECT balance AS dentro_de_la_transaccion FROM accounts WHERE id = 1;
ROLLBACK;
SELECT balance AS despues_del_rollback FROM accounts WHERE id = 1;
```

Dentro de la transacción ves el cambio. Después del `ROLLBACK`, la base vuelve al estado anterior.

> **Sin `BEGIN`, cada sentencia es su propia transacción.** Se confirma sola apenas termina (modo *autocommit*). Por eso una transferencia en dos `UPDATE` sueltos puede quedar a medias si falla el segundo.

### Bloqueos (locks)

Cuando dos usuarios modifican los mismos datos a la vez, el motor usa **bloqueos** para que no se pisen: el segundo espera a que el primero termine.

- Un motor como PostgreSQL, MySQL (InnoDB) o SQL Server bloquea normalmente **filas**, y varias personas pueden escribir al mismo tiempo en filas distintas.
- SQLite permite **un solo escritor a la vez** en toda la base. Alcanza para una aplicación pequeña o un archivo local, pero no para muchos usuarios escribiendo.
- Un **deadlock** ocurre cuando dos transacciones se esperan mutuamente: A tiene lo que B necesita y B tiene lo que A necesita. El motor detecta el caso y cancela una de las dos.

### Buenas prácticas

- Mantené las transacciones **cortas**: mientras están abiertas, retienen bloqueos.
- Agrupá dentro de una transacción todo lo que debe ocurrir junto.
- Prevé el caso de error: si algo falla, `ROLLBACK`.
