import type { Transaction, TransactionType } from "../types";

/** O que o app consegue sugerir a partir de um lançamento anterior */
export interface EntrySuggestion {
  name: string;
  type: TransactionType;
  category: string;
  amount: number;
  paymentMethod?: string;
  count: number;
}

const normalize = (s: string) =>
  s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "");

const DAY = 24 * 60 * 60 * 1000;

/**
 * Lançamentos que a pessoa mais repete (últimos 120 dias), do mais frequente
 * para o menos frequente. Cada um traz os dados da ocorrência mais recente.
 * As transações chegam ordenadas da mais nova para a mais antiga.
 */
export function getFrequentEntries(transactions: Transaction[], limit = 6): EntrySuggestion[] {
  const since = Date.now() - 120 * DAY;
  const byName = new Map<string, EntrySuggestion>();
  for (const tx of transactions) {
    if (tx.type === "transfer") continue;
    if (new Date(`${tx.date}T12:00:00`).getTime() < since) continue;
    const key = normalize(tx.name);
    if (!key) continue;
    const found = byName.get(key);
    if (found) {
      found.count += 1;
    } else {
      byName.set(key, {
        name: tx.name.trim(),
        type: tx.type,
        category: tx.category,
        amount: tx.amount,
        paymentMethod: tx.paymentMethod,
        count: 1,
      });
    }
  }
  // Empate na frequência: vale a ordem de inserção, que já é a mais recente primeiro
  return [...byName.values()].sort((a, b) => b.count - a.count).slice(0, limit);
}

/** Último lançamento com esse nome (sem diferenciar maiúsculas ou acentos) */
export function findLastByName(transactions: Transaction[], name: string): EntrySuggestion | null {
  const key = normalize(name);
  if (!key) return null;
  const tx = transactions.find((t) => normalize(t.name) === key && t.type !== "transfer");
  if (!tx) return null;
  return {
    name: tx.name,
    type: tx.type,
    category: tx.category,
    amount: tx.amount,
    paymentMethod: tx.paymentMethod,
    count: 1,
  };
}

/** Nomes já usados, sem repetição, do mais recente para o mais antigo (para o autocompletar) */
export function getKnownNames(transactions: Transaction[], limit = 40): string[] {
  const seen = new Set<string>();
  const names: string[] = [];
  for (const tx of transactions) {
    const key = normalize(tx.name);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    names.push(tx.name.trim());
    if (names.length >= limit) break;
  }
  return names;
}

/** Última forma de pagamento usada neste aparelho */
const LAST_PAYMENT_KEY = "ff-last-payment";

export function getLastPaymentMethod(): string {
  try {
    return localStorage.getItem(LAST_PAYMENT_KEY) ?? "";
  } catch {
    return "";
  }
}

export function rememberPaymentMethod(method?: string) {
  if (!method) return;
  try {
    localStorage.setItem(LAST_PAYMENT_KEY, method);
  } catch {
    /* sem armazenamento local: só não lembra */
  }
}

/** Converte o texto do campo de valor ("12,90" ou "12.90") em número */
export function parseAmount(value: string): number {
  const n = parseFloat(value.replace(",", "."));
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : NaN;
}
