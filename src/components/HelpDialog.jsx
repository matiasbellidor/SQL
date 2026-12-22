import { ChevronDown } from 'lucide-react';
import Dialog from './Dialog.jsx';
import { COURSE_URL } from '../data/levels/index.js';

// Real questions about how this app works (not template questions).
const FAQ = [
  {
    q: '¿Cómo sabe la app si mi respuesta es correcta?',
    a: (
      <p>
        Ejecuta tu consulta y la solución del ejercicio sobre la misma base, y compara los resultados: cantidad de columnas, valores y filas. No compara el texto SQL, así que hay muchas formas válidas de resolver lo mismo. En los ejercicios donde el orden importa se avisa en la pestaña Esperado.
      </p>
    ),
  },
  {
    q: '¿Qué motor de base de datos usa?',
    a: (
      <p>
        SQLite, ejecutado en tu navegador con sql.js. El SQL básico es igual en MySQL, PostgreSQL y SQL Server, pero algunas funciones cambian (fechas, texto, limitar filas). En el nivel 3 hay una sección con las diferencias.
      </p>
    ),
  },
  {
    q: '¿Puedo romper la base de datos?',
    a: <p>No. Cada ejecución parte de una copia limpia, así que podés probar un DELETE, un DROP o un UPDATE sin consecuencias. Por eso los cambios no se conservan entre ejecuciones.</p>,
  },
  {
    q: '¿Se conecta a algún servidor?',
    a: (
      <p>
        Solo para descargar el motor SQL, un archivo .wasm de unos 670 KB que se pide al CDN jsDelivr una vez por visita. Si el CDN no responde, la app usa una copia incluida. No hay cuentas, cookies ni analítica. Los enlaces al curso y a LinkedIn abren sitios externos en una pestaña nueva.
      </p>
    ),
  },
  {
    q: '¿Dónde se guarda mi progreso?',
    a: (
      <p>
        Solo en el almacenamiento de tu navegador (localStorage). No se envía a ningún servidor ni se usa para analítica. Si cambiás de navegador o de dispositivo, empezás de cero. Con «Borrar mi progreso», en el pie de página, se elimina todo.
      </p>
    ),
  },
  {
    q: '¿Qué pasa si mi consulta tarda mucho?',
    a: <p>Se cancela a los 5 segundos y el laboratorio sigue funcionando. Suele pasar por un JOIN sin condición (producto cartesiano) o una consulta recursiva sin fin.</p>,
  },
  {
    q: '¿Qué cuenta como resolver «sin ayuda»?',
    a: <p>Abrir una pista o ver la solución no bloquea el ejercicio, pero ese ejercicio ya no suma para el logro «Sin ayuda».</p>,
  },
  {
    q: 'Atajos de teclado',
    a: (
      <p>
        <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 text-xs">Ctrl</kbd> + <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 text-xs">Enter</kbd> (o <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 text-xs">⌘</kbd> + <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 text-xs">Enter</kbd> en Mac) ejecuta la consulta desde el editor. Con <kbd className="rounded-md border border-line-strong px-1.5 py-0.5 text-xs">Tab</kbd> salís del editor y con las flechas te movés entre las pestañas.
      </p>
    ),
  },
  {
    q: '¿Qué relación tiene con el curso de Dalto?',
    a: (
      <p>
        La estructura sigue los capítulos del{' '}
        <a href={COURSE_URL} target="_blank" rel="noopener noreferrer" className="text-accent underline underline-offset-4">
          curso de SQL de Dalto
        </a>{' '}
        y cada sección de teoría enlaza al minuto correspondiente del video. Los textos, ejercicios y datos son propios. Es un proyecto independiente, sin vínculo oficial con el canal.
      </p>
    ),
  },
];

export default function HelpDialog({ open, onClose }) {
  return (
    <Dialog open={open} onClose={onClose} title="Ayuda y preguntas frecuentes" wide>
      <div className="flex flex-col gap-2">
        {FAQ.map((item) => (
          <details key={item.q} className="group rounded-xl border border-line">
            <summary className="flex min-h-[48px] list-none items-center justify-between gap-3 rounded-xl px-4 py-2 text-left text-[15px] font-semibold text-fg hover:bg-surface-2/70 [&::-webkit-details-marker]:hidden">
              {item.q}
              <ChevronDown size={16} aria-hidden="true" className="shrink-0 text-muted transition-transform group-open:rotate-180" />
            </summary>
            <div className="space-y-2 px-4 pb-4 text-sm leading-6 text-fg-soft">{item.a}</div>
          </details>
        ))}
      </div>
    </Dialog>
  );
}
