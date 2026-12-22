// Translates SQLite error messages into Spanish explanations with the likely cause.

const RULES = [
  {
    test: /no such table: (.+)/i,
    title: (m) => `La tabla «${m[1]}» no existe.`,
    help: 'Revisá el nombre en la pestaña Esquema. Un error de tipeo o una tabla de otro nivel son las causas más comunes.',
  },
  {
    test: /no such column: (.+)/i,
    title: (m) => `La columna «${m[1]}» no existe.`,
    help: 'Revisá el nombre en la pestaña Esquema. Un alias definido en SELECT no se puede usar en WHERE, pero sí en ORDER BY. Los textos van entre comillas simples.',
  },
  {
    test: /ambiguous column name: (.+)/i,
    title: (m) => `La columna «${m[1]}» existe en más de una tabla.`,
    help: 'Anteponé el alias de la tabla, por ejemplo c.CustomerID.',
  },
  {
    test: /near "(.*?)": syntax error/i,
    title: (m) => `Error de sintaxis cerca de «${m[1]}».`,
    help: 'Revisá comas, paréntesis, comillas y el orden de las cláusulas: SELECT, FROM, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT.',
  },
  {
    test: /incomplete input/i,
    title: () => 'La sentencia está incompleta.',
    help: 'Falta cerrar un paréntesis, una comilla o completar una cláusula.',
  },
  {
    test: /aggregate functions are not allowed in the WHERE clause|misuse of aggregate/i,
    title: () => 'No se puede usar una función de agregación en WHERE.',
    help: 'Para filtrar por el resultado de COUNT, SUM o AVG usá HAVING después de GROUP BY.',
  },
  {
    test: /UNIQUE constraint failed: (.+)/i,
    title: (m) => `Ya existe un registro con ese valor (${m[1]}).`,
    help: 'Una clave primaria o una columna UNIQUE no admite duplicados.',
  },
  {
    test: /NOT NULL constraint failed: (.+)/i,
    title: (m) => `La columna ${m[1]} no admite valores vacíos (NULL).`,
    help: 'Indicá un valor para esa columna en el INSERT.',
  },
  {
    test: /FOREIGN KEY constraint failed/i,
    title: () => 'El valor no existe en la tabla relacionada.',
    help: 'Una clave foránea tiene que apuntar a un registro existente.',
  },
  {
    test: /table (.+) already exists/i,
    title: (m) => `La tabla ${m[1]} ya existe.`,
    help: 'Usá otro nombre, o CREATE TABLE IF NOT EXISTS.',
  },
  {
    test: /(view|index|trigger) (.+) already exists/i,
    title: (m) => `Ya existe ${m[1] === 'trigger' ? 'el' : 'la'} ${m[1]} ${m[2]}.`,
    help: 'Cada ejecución parte de la base original, así que probablemente el script lo crea dos veces.',
  },
  {
    test: /no such function: (.+)/i,
    title: (m) => `La función ${m[1]}() no existe en SQLite.`,
    help: 'Cada motor tiene sus propias funciones. Revisá la teoría sobre las diferencias entre DBMS.',
  },
  {
    test: /cannot start a transaction within a transaction/i,
    title: () => 'Ya hay una transacción abierta.',
    help: 'Cerrala con COMMIT o ROLLBACK antes de abrir otra con BEGIN.',
  },
  {
    test: /timeout|interrupted/i,
    title: () => 'La consulta tardó demasiado y se canceló.',
    help: 'Revisá que no falte una condición de JOIN (un producto cartesiano multiplica las filas) y que no haya un bucle infinito.',
  },
];

export function explainSqlError(raw, failingSql) {
  const message = String(raw || 'Error desconocido');
  for (const rule of RULES) {
    const m = message.match(rule.test);
    if (m) return { title: rule.title(m), help: rule.help, raw: message, failingSql: failingSql || null };
  }
  return { title: 'SQLite no pudo ejecutar la consulta.', help: 'Leé el mensaje técnico de abajo y revisá la sentencia.', raw: message, failingSql: failingSql || null };
}
