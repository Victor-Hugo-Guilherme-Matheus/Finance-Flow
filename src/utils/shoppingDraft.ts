import { useEffect, useState } from "react";

/** Lista de compras em andamento, guardada no aparelho até ser finalizada */
export interface ShoppingItem {
  id: string;
  name: string;
  amount: number;
}

export interface ShoppingDraft {
  store: string;
  category: string;
  paymentMethod: string;
  items: ShoppingItem[];
}

const KEY = "ff-shopping-draft";
const EVENT = "ff-shopping-draft-change";

export function loadShoppingDraft(): ShoppingDraft | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const draft = JSON.parse(raw) as ShoppingDraft;
    return Array.isArray(draft.items) ? draft : null;
  } catch {
    return null;
  }
}

export function saveShoppingDraft(draft: ShoppingDraft | null) {
  try {
    if (draft && draft.items.length > 0) localStorage.setItem(KEY, JSON.stringify(draft));
    else localStorage.removeItem(KEY);
  } catch {
    /* sem armazenamento local: a lista vale só enquanto a tela está aberta */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function shoppingTotal(items: ShoppingItem[]): number {
  return Math.round(items.reduce((s, i) => s + i.amount, 0) * 100) / 100;
}

/** Total da lista em andamento (ou null se não houver), atualizado quando a lista muda */
export function useShoppingDraftTotal(): number | null {
  const read = () => {
    const d = loadShoppingDraft();
    return d && d.items.length > 0 ? shoppingTotal(d.items) : null;
  };
  const [total, setTotal] = useState<number | null>(read);
  useEffect(() => {
    const update = () => setTotal(read());
    window.addEventListener(EVENT, update);
    window.addEventListener("storage", update);
    return () => {
      window.removeEventListener(EVENT, update);
      window.removeEventListener("storage", update);
    };
  }, []);
  return total;
}
