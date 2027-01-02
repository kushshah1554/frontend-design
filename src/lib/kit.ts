// Prices of a team order. All money is in cents.
export const TIERS = [{ pairs: 100, cents: 990 }, { pairs: 200, cents: 890 }, { pairs: 300, cents: 790 }];
export const MINIMUM = TIERS[0].pairs;
const DISCOUNT = 0.05; // for paying in full

export function price(pairs: number, payInFull: boolean) {
  const each = (TIERS.findLast((t) => pairs >= t.pairs) ?? TIERS[0]).cents;
  const sum = pairs * each;
  const saved = payInFull ? Math.round(sum * DISCOUNT) : 0;
  const total = sum - saved;
  return { each, sum, saved, total, deposit: Math.round(total / 2) };
}

const format = new Intl.NumberFormat("en-IE", { style: "currency", currency: "EUR" });
export const euro = (cents: number) => format.format(cents / 100);

/** At most two capital letters. */
export const toInitials = (text: string) => text.replace(/[^\p{L}]/gu, "").toUpperCase().slice(0, 2);
