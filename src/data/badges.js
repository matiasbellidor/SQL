// Badges. Each one is defined with a declarative criterion evaluated by lib/badges.js.
// icon is the name of a lucide-react icon (resolved in components/BadgeIcon.jsx).
//
// Criteria:
//  { type: 'count', count }            exercises solved in total
//  { type: 'clean', count }            exercises solved without hints or solution
//  { type: 'topics', topics }          every exercise whose topic is in the list
//  { type: 'tab', levelId, tabId }     every exercise of that tab
//  { type: 'level', levelId }          all the practical content of a level
//  { type: 'theory' }                  every theory section read
//  { type: 'everything' }              the whole course

export const BADGES = [
  {
    id: 'primera-consulta',
    name: 'Primera consulta',
    description: 'Resolvé tu primer ejercicio.',
    icon: 'Play',
    criterion: { type: 'count', count: 1 },
  },
  {
    id: 'filtros-finos',
    name: 'Filtros finos',
    description: 'Resolvé todos los ejercicios de WHERE, BETWEEN, LIKE, IN y NULL del nivel básico.',
    icon: 'Filter',
    criterion: { type: 'topics', topics: ['WHERE', 'AND/OR/NOT', 'BETWEEN', 'LIKE', 'IN', 'IS NULL'] },
  },
  {
    id: 'sin-ayuda',
    name: 'Sin ayuda',
    description: 'Resolvé 8 ejercicios sin abrir pistas ni la solución.',
    icon: 'LightbulbOff',
    criterion: { type: 'clean', count: 8 },
  },
  {
    id: 'cimientos',
    name: 'Cimientos',
    description: 'Completá la práctica y los retos del nivel básico.',
    icon: 'Layers',
    criterion: { type: 'level', levelId: 'basico' },
  },
  {
    id: 'agrupador',
    name: 'Agrupador',
    description: 'Resolvé todos los ejercicios de funciones de agregación, GROUP BY y HAVING.',
    icon: 'Sigma',
    criterion: { type: 'topics', topics: ['Agregación', 'GROUP BY', 'HAVING'] },
  },
  {
    id: 'maestro-de-joins',
    name: 'Maestro de Joins',
    description: 'Resolvé todos los ejercicios de JOIN y UNION.',
    icon: 'Merge',
    criterion: { type: 'topics', topics: ['JOIN', 'UNION'] },
  },
  {
    id: 'analista-de-datos',
    name: 'Analista de Datos',
    description: 'Resolvé todos los retos corporativos del nivel intermedio.',
    icon: 'ChartColumn',
    criterion: { type: 'tab', levelId: 'intermedio', tabId: 'retos' },
  },
  {
    id: 'consulta-experta',
    name: 'Consulta experta',
    description: 'Completá la práctica y los retos del nivel intermedio.',
    icon: 'Table2',
    criterion: { type: 'level', levelId: 'intermedio' },
  },
  {
    id: 'arquitecto-de-datos',
    name: 'Arquitecto de Datos',
    description: 'Resolvé los ejercicios de vistas, índices, transacciones y triggers.',
    icon: 'Blocks',
    criterion: { type: 'topics', topics: ['Vistas', 'Índices', 'Transacciones', 'Triggers'] },
  },
  {
    id: 'embudo-cerrado',
    name: 'Embudo cerrado',
    description: 'Completá el proyecto final de embudo y cohortes.',
    icon: 'Funnel',
    criterion: { type: 'tab', levelId: 'avanzado', tabId: 'proyecto' },
  },
  {
    id: 'lectura-al-dia',
    name: 'Lectura al día',
    description: 'Marcá como leída toda la teoría de los tres niveles.',
    icon: 'BookOpenCheck',
    criterion: { type: 'theory' },
  },
  {
    id: 'sql-de-punta-a-punta',
    name: 'SQL de punta a punta',
    description: 'Completá el 100 % del curso.',
    icon: 'Trophy',
    criterion: { type: 'everything' },
  },
];
