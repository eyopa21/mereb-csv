import * as fs from 'fs';
import * as readline from 'readline';

function normalizeHeaderCell(s: string): string {
  return String(s ?? '').trim().toLowerCase();
}

export function parseCsvLine(line: string): string[] {
  // Simple CSV split (no quoted field support). Assumes no commas within fields.
  return line.split(',').map((c) => c.trim());
}

export async function aggregateCsvStream(readable: NodeJS.ReadableStream): Promise<Map<string, number>> {
  const rl = readline.createInterface({ input: readable, crlfDelay: Infinity });
  let headerParsed = false;
  let deptIdx = -1;
  let salesIdx = -1;
  const totals = new Map<string, number>();

  for await (const line of rl) {
    const trimmed = String(line).trim();
    if (trimmed.length === 0) continue;
    const cells = parseCsvLine(trimmed);
    if (!headerParsed) {
      const headers = cells.map(normalizeHeaderCell);
      deptIdx = headers.indexOf('department name');
      salesIdx = headers.indexOf('number of sales');
      if (deptIdx === -1 || salesIdx === -1) {
        throw new Error('Invalid CSV header. Expected Department Name, Date, Number of Sales');
      }
      headerParsed = true;
      continue;
    }
    if (cells.length <= Math.max(deptIdx, salesIdx)) continue;
    const dept = cells[deptIdx];
    const salesRaw = cells[salesIdx];
    const num = parseInt(salesRaw, 10);
    const add = Number.isFinite(num) ? num : 0;
    const prev = totals.get(dept) ?? 0;
    totals.set(dept, prev + add);
  }

  return totals;
}

export async function aggregateCsvFile(filePath: string): Promise<Map<string, number>> {
  const stream = fs.createReadStream(filePath, { encoding: 'utf8' });
  return aggregateCsvStream(stream);
}

export async function writeAggregatesToCsv(totals: Map<string, number>, outPath: string): Promise<void> {
  const header = 'Department Name,Total Number of Sales\n';
  const lines: string[] = [header];
  const depts = Array.from(totals.keys()).sort((a, b) => a.localeCompare(b));
  for (const dep of depts) {
    const val = totals.get(dep) ?? 0;
    lines.push(`${dep},${val}\n`);
  }
  await fs.promises.writeFile(outPath, lines.join(''), 'utf8');
}

