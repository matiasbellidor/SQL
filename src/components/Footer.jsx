import linkedinLogo from '../assets/linkedin.png';
import { COURSE_URL } from '../data/levels/index.js';

// Creator's LinkedIn profile (taken from the author's Obsidian vault notes).
const LINKEDIN_URL = 'https://www.linkedin.com/in/matiasbellido';

const link = 'font-semibold text-fg underline decoration-line-strong underline-offset-4 hover:text-accent hover:decoration-accent';

/**
 * Footer: mandatory credits (creator and course) and privacy control.
 * On phones it stacks and centers; from lg up it is a single row with separated blocks.
 */
export default function Footer({ onResetProgress }) {
  return (
    <footer className="shrink-0 border-t border-line bg-surface px-4 py-4 text-sm text-fg-soft sm:px-6">
      <div className="mx-auto flex max-w-[1600px] flex-col items-center gap-3 text-center lg:flex-row lg:justify-between lg:gap-8 lg:text-left">
        <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 lg:justify-start">
          <span>Creado por</span>
          <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[32px] items-center gap-2 ${link}`}>
            <img src={linkedinLogo} alt="" width="20" height="20" className="h-5 w-5" />
            Matías Rodrigo Bellido
            <span className="sr-only">(se abre en una pestaña nueva, LinkedIn)</span>
          </a>
        </p>
        <p>
          Basado en el curso de SQL de{' '}
          <a href={COURSE_URL} target="_blank" rel="noopener noreferrer" className={`inline-flex min-h-[32px] items-center ${link}`}>
            Dalto<span className="sr-only"> (se abre en una pestaña nueva, YouTube)</span>
          </a>
        </p>
        <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-muted lg:justify-end">
          <span>Tu progreso se guarda solo en este navegador.</span>
          <button
            type="button"
            onClick={onResetProgress}
            className="min-h-[32px] rounded-md px-2 text-danger underline underline-offset-4 hover:bg-danger/10"
          >
            Borrar mi progreso
          </button>
        </p>
      </div>
    </footer>
  );
}
