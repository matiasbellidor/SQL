// Minimal SQL highlighting for the code blocks in the theory.
// The editor uses CodeMirror; this avoids loading it just to display text.

const KEYWORDS = new Set(
  `select from where and or not in is null like between as order by group having limit offset distinct union all
  join inner left right full outer cross on using insert into values update set delete create table view index trigger
  drop alter add column primary key foreign references default unique check if exists begin commit rollback transaction
  case when then else end with recursive over partition asc desc explain query plan pragma after before for each row
  autoincrement integer text real numeric blob intersect except cast collate escape glob natural replace`.split(/\s+/),
);
const FUNCTIONS = new Set(
  `count sum avg min max round abs coalesce ifnull nullif length lower upper substr trim date datetime strftime julianday
  row_number rank dense_rank lag lead iva typeof printf group_concat random total`.split(/\s+/),
);

const TOKEN = /(--[^\n]*|\/\*[\s\S]*?\*\/)|('(?:[^']|'')*'|"(?:[^"]|"")*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_][A-Za-z0-9_]*)|(\s+)|([\s\S])/g;

/** Returns [{ text, cls }] to render with spans. */
export function highlightSql(code) {
  const out = [];
  let m;
  TOKEN.lastIndex = 0;
  while ((m = TOKEN.exec(code)) !== null) {
    const [text, comment, string, number, word] = m;
    let cls = null;
    if (comment) cls = 'tok-comment';
    else if (string) cls = 'tok-string';
    else if (number) cls = 'tok-number';
    else if (word) {
      const w = word.toLowerCase();
      if (KEYWORDS.has(w)) cls = 'tok-keyword';
      else if (FUNCTIONS.has(w) && code[TOKEN.lastIndex] === '(') cls = 'tok-function';
    }
    out.push({ text, cls });
  }
  return out;
}
