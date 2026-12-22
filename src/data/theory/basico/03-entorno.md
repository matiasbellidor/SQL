Para trabajar con SQL hace falta un **gestor de bases de datos** (DBMS) que guarde los datos y ejecute las consultas, y un **cliente** donde escribirlas. En el curso se instala un gestor en la computadora y una herramienta gráfica para usarlo.

### La instalación, simulada

En esta app no instalás nada. Los tres pasos del curso ya están resueltos:

1. **El gestor (DBMS).** SQLite corre en tu navegador gracias a sql.js, una versión de SQLite compilada a WebAssembly. Comprobá que está activo y qué versión es:

```sql
SELECT sqlite_version() AS version;
```

2. **El cliente.** Es el editor SQL de esta página: escribís la consulta, tocás **Ejecutar** (o `Ctrl` + `Enter`) y ves el resultado en la tabla.

3. **Una base de datos para practicar.** Ya está cargada. Estas son sus tablas:

```sql
SELECT name AS tabla
FROM sqlite_master
WHERE type = 'table'
ORDER BY name;
```

### Cómo funciona el laboratorio

- Cada vez que ejecutás, la consulta corre sobre **una copia limpia** de la base. Podés borrar, modificar y romper lo que quieras: la próxima ejecución parte de cero.
- Los cambios **no se guardan** entre ejecuciones. Eso es a propósito: así cada ejercicio es repetible.
- La pestaña **Esquema** (a la derecha) muestra las tablas, sus columnas y las claves.

> **Si querés trabajar con tu propia base,** en una computadora real se instala SQLite o un cliente como DB Browser, que es el que se usa en el curso. Todo lo que aprendas acá se traslada igual.
