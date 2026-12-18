/**
 * Availability helpers — one place that decides what "sold out" means.
 * A product is sold out when its stock (Admin → Products → Stock) is 0.
 * The backend enforces the same rule on the cart and at checkout.
 */
export const LOW_STOCK_THRESHOLD = 10;

type WithStock = { stock: number | null | undefined };

export const isSoldOut = (p: WithStock) => typeof p.stock === 'number' && p.stock <= 0;

export type StockStatus = 'sold_out' | 'low' | 'in_stock';

export function stockStatus(p: WithStock): StockStatus {
  if (isSoldOut(p)) return 'sold_out';
  if (typeof p.stock === 'number' && p.stock <= LOW_STOCK_THRESHOLD) return 'low';
  return 'in_stock';
}

/** Stable sort that keeps the given order but moves sold-out products to the end. */
export function soldOutLast<T extends WithStock>(list: T[]): T[] {
  return list
    .map((p, i) => ({ p, i, s: isSoldOut(p) ? 1 : 0 }))
    .sort((a, b) => a.s - b.s || a.i - b.i)
    .map((x) => x.p);
}

/** Why a cart line cannot be checked out as-is (null = fine). */
export type LineIssue = 'sold_out' | 'exceeds_stock' | null;
export function lineIssue(line: { quantity: number; product: WithStock }): LineIssue {
  if (isSoldOut(line.product)) return 'sold_out';
  if (typeof line.product.stock === 'number' && line.quantity > line.product.stock) return 'exceeds_stock';
  return null;
}
export const lineIssueText = (line: { quantity: number; product: WithStock }) => {
  const issue = lineIssue(line);
  if (issue === 'sold_out') return 'Sold out — remove to continue';
  if (issue === 'exceeds_stock') return `Only ${line.product.stock} in stock — lower the quantity`;
  return '';
};
