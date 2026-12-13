// A small CSV reader for the Playground: header row, comma or semicolon separated,
// double quotes allowed. Returns { columns, rows } with numbers parsed where possible.
export function parseCsv(text, maxRows = 2000) {
  const lines = String(text)
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim() !== '');
  if (lines.length < 2) throw new Error('need a header row and at least one data row');
  const sep = (lines[0].match(/;/g) || []).length > (lines[0].match(/,/g) || []).length ? ';' : ',';
  const split = (line) => {
    const out = [];
    let cur = '';
    let q = false;
    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      if (ch === '"') {
        if (q && line[i + 1] === '"') {
          cur += '"';
          i++;
        } else q = !q;
      } else if (ch === sep && !q) {
        out.push(cur);
        cur = '';
      } else cur += ch;
    }
    out.push(cur);
    return out.map((s) => s.trim());
  };
  const columns = split(lines[0]).map((c, i) => c || `col${i + 1}`);
  const rows = lines.slice(1, maxRows + 1).map((l) => {
    const cells = split(l);
    const r = {};
    columns.forEach((c, i) => {
      const v = cells[i] ?? '';
      const n = Number(v);
      r[c] = v !== '' && Number.isFinite(n) ? n : v;
    });
    return r;
  });
  return { columns, rows };
}

// Columns whose values are all numbers.
export const numericColumns = (columns, rows) => columns.filter((c) => rows.length && rows.every((r) => typeof r[c] === 'number'));

// Columns with exactly two distinct values (usable as a class label).
export const binaryColumns = (columns, rows) => columns.filter((c) => new Set(rows.map((r) => r[c])).size === 2);
