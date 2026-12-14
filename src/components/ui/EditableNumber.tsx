import { useEffect, useRef, useState } from 'react';
import { brl, brlCompact, dec1, int, parseEntrada, passo, pct } from '../../domain/format';
import type { Path } from '../../state/paths';
import { seedValue, useStore, useValue } from '../../state/store';
import { ChangeDot } from './ChangeDot';
import { cn } from './cn';

export type EditFormato = 'brl' | 'brlCompact' | 'pct' | 'int' | 'dec1' | 'contas';

const show = (v: number | null, f: EditFormato): string => {
  if (v === null) return 'a preencher';
  switch (f) {
    case 'brl':
      return brl(v);
    case 'brlCompact':
      return brlCompact(v);
    case 'pct':
      return pct(v, Math.round(v * 1000) % 10 === 0 ? 0 : 1);
    case 'int':
    case 'contas':
      return int(v);
    case 'dec1':
      return dec1(v);
  }
};

const rascunho = (v: number | null, f: EditFormato): string => {
  if (v === null) return '';
  if (f === 'pct') return String(Math.round(v * 1000) / 10).replace('.', ',');
  if (f === 'dec1') return String(Math.round(v * 100) / 100).replace('.', ',');
  return String(Math.round(v * 100) / 100).replace('.', ',');
};

export interface EditableNumberProps {
  path: Path;
  formato: EditFormato;
  /** Rótulo completo para leitores de tela, sem o valor (ex.: "Conta para reunião, Tier 1"). */
  label: string;
  min?: number;
  max?: number;
  /** Aceita vazio como "a preencher" (null). */
  nullable?: boolean;
  /** Validação extra: devolve a mensagem de erro, ou null. */
  validate?: (v: number) => string | null;
  className?: string;
  /** Desabilitado quando o motor está desligado. */
  disabled?: boolean;
}

/** Campo inline (PRD §7.2): clique ou Enter abre; Enter ou sair confirma; Esc cancela; setas mudam um passo. */
export function EditableNumber({ path, formato, label, min = 0, max, nullable, validate, className, disabled }: EditableNumberProps) {
  const value = useValue<number | null>(path);
  const set = useStore((s) => s.set);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [erro, setErro] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const maxEf = max ?? (formato === 'pct' ? 1 : Infinity);
  const tipoParse = formato === 'pct' ? 'pct' : formato.startsWith('brl') ? 'brl' : 'num';

  useEffect(() => {
    if (editing) inputRef.current?.select();
  }, [editing]);

  const checar = (v: number): string | null => {
    if (!Number.isFinite(v)) return 'Número inválido.';
    if (v < min) return formato === 'pct' ? 'Use uma taxa entre 0 e 100%.' : `O valor precisa ser ≥ ${show(min, formato)}.`;
    if (v > maxEf) return formato === 'pct' ? 'Use uma taxa entre 0 e 100%.' : `O valor precisa ser ≤ ${show(maxEf, formato)}.`;
    return validate?.(v) ?? null;
  };

  const aplicar = (v: number | null) => {
    if (v === null) {
      if (nullable) set(path, null);
      return true;
    }
    const e = checar(v);
    if (e) {
      setErro(e);
      return false;
    }
    setErro(null);
    set(path, formato === 'int' || formato === 'contas' ? Math.round(v) : v);
    return true;
  };

  const confirmar = () => {
    const t = draft.trim();
    if (t === '' && nullable) {
      aplicar(null);
      setEditing(false);
      return;
    }
    const v = parseEntrada(t, tipoParse);
    if (v === null) {
      setErro('Não entendi esse número. Ex.: 35%, 0,35, 350 mil, 1,5 mi.');
      return;
    }
    if (aplicar(v)) {
      setEditing(false);
      requestAnimationFrame(() => btnRef.current?.focus());
    }
  };

  const nudge = (dir: 1 | -1, shift: boolean) => {
    const cur = value ?? 0;
    const tipoPasso = formato === 'pct' ? 'pct' : formato.startsWith('brl') ? 'brl' : formato === 'contas' ? 'contas' : formato === 'dec1' ? 'dec1' : 'int';
    const p = passo(tipoPasso, cur) * (shift ? 10 : 1);
    let n = Math.round((cur + dir * p) / p) * p;
    if (Math.abs(n - (cur + dir * p)) > p / 2) n = cur + dir * p;
    n = Math.min(maxEf, Math.max(min, Number(n.toFixed(6))));
    const e = validate?.(n);
    if (e) {
      setErro(e);
      return;
    }
    setErro(null);
    set(path, n);
  };

  const seedV = seedValue(path) as number | null | undefined;
  const seedTxt = seedV === undefined ? 'não existe' : show(seedV, formato);
  const txt = show(value, formato);

  return (
    <span className={cn('relative inline-flex items-center gap-0.5', className)}>
      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          aria-label={label}
          aria-invalid={!!erro}
          aria-describedby={erro ? pathId(path) : undefined}
          onChange={(e) => {
            setDraft(e.target.value);
            setErro(null);
          }}
          onBlur={() => {
            if (!erro) confirmar();
            else {
              setEditing(false);
              setErro(null);
            }
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              confirmar();
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setEditing(false);
              setErro(null);
              requestAnimationFrame(() => btnRef.current?.focus());
            }
          }}
          inputMode="decimal"
          className="num w-[9ch] rounded-field border-[1.5px] border-blue-500 bg-blue-50 px-1 py-0 text-inherit text-blue-600 outline-none"
          style={{ width: `${Math.max(5, draft.length + 2)}ch` }}
        />
      ) : (
        <button
          ref={btnRef}
          type="button"
          disabled={disabled}
          aria-label={`${label}, ${txt}. Editar`}
          onClick={() => {
            setDraft(rascunho(value, formato));
            setEditing(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
              e.preventDefault();
              nudge(e.key === 'ArrowUp' ? 1 : -1, e.shiftKey);
            }
          }}
          className={cn(
            'editable num -mx-0.5 cursor-text rounded-[4px] px-0.5 text-blue-600 decoration-blue-500/60 decoration-dotted decoration-1 underline-offset-[3px] transition-colors duration-150 ease-out hover:bg-blue-50 hover:underline focus-visible:underline disabled:cursor-default disabled:text-ink-2 disabled:no-underline',
            value === null && 'italic text-warning-text underline decoration-warning',
          )}
        >
          {txt}
        </button>
      )}
      <ChangeDot path={path} seedText={seedTxt} />
      {erro && (
        <span
          id={pathId(path)}
          role="alert"
          className="absolute left-0 top-full z-30 mt-1 w-max max-w-[240px] rounded-field border border-critical bg-surface-1 px-2 py-1 text-small font-normal text-critical-text shadow-pop"
        >
          {erro}
        </span>
      )}
    </span>
  );
}

const pathId = (p: Path) => 'erro-' + p.join('-');
