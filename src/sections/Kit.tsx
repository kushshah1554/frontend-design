"use client";
import { useRef, useState, type ReactNode } from "react";
import Button from "@/components/Button";
import Logo from "@/components/Logo";
import Sweep from "@/components/Sweep";
import { content } from "@/content";
import { euro, MINIMUM, price, TIERS, toInitials } from "@/lib/kit";
import KitPreview from "./KitPreview";
import KitReview from "./KitReview";

const t = content.kit;
type Size = keyof typeof t.sizes;
type Player = { id: number; initials: string; size: Size; pairs: number };
const SIZES = Object.keys(t.sizes) as Size[];
const mail = (subject: string, lines: string[] = []) =>
  `mailto:${t.email}?subject=${encodeURIComponent(subject)}${lines.length ? `&body=${encodeURIComponent(lines.join("\r\n"))}` : ""}`;

/** One part of the form. It can be folded. value = what is chosen */
function Part({ title, optional, value, children }: { title: string; optional?: boolean; value: string; children: ReactNode }) {
  return (
    <details open className="group border-t border-cream/25 py-7">
      <summary className="flex cursor-pointer list-none items-baseline gap-3 outline-offset-4 focus-visible:outline-2 focus-visible:outline-orange [&::-webkit-details-marker]:hidden">
        <h2 className="text-[22px]/[1.3]">{title}</h2>
        {optional && <span className="label text-[10px] text-cream/60">{t.optional}</span>}
        <span className="label ml-auto text-right text-[11px] text-cream/60">{value}</span>
        <span className="w-3 text-right text-cream/80" aria-hidden><i className="not-italic group-open:hidden">+</i><i className="hidden not-italic group-open:inline">–</i></span>
      </summary>
      <div className="pt-5">{children}</div>
    </details>
  );
}

type CardProps = { name: string; checked: boolean; onPick: () => void; title: string; badge?: string; children: ReactNode };
function Card({ name, checked, onPick, title, badge, children }: CardProps) {
  return (
    <label className="relative block cursor-pointer rounded-md border border-cream/25 p-[19px] transition-colors hover:border-cream/60 has-checked:border-cream has-checked:bg-cream/6 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-orange">
      <input type="radio" name={name} checked={checked} onChange={onPick} className="peer sr-only" />
      <i className="absolute top-3 right-3 hidden size-2 bg-orange peer-checked:block" />
      {badge && <span className="absolute -top-2 left-3 bg-orange px-1.5 py-0.5 font-mono text-[10px] tracking-[.14em] text-ink uppercase">{badge}</span>}
      <span className="block text-[18px]/[1.4]">{title}</span>
      <span className="mt-1 block text-[14px]/[1.4] text-cream/60">{children}</span>
    </label>
  );
}

function Cards({ legend, three, children }: { legend: string; three?: boolean; children: ReactNode }) {
  return (
    <fieldset>
      <legend className="sr-only">{legend}</legend>
      <div className={`grid gap-3 ${three ? "grid-cols-3 phone:grid-cols-1" : "grid-cols-2"}`}>{children}</div>
    </fieldset>
  );
}

const FIELD = "h-11 rounded-md border border-cream/25 bg-transparent px-2 text-center font-mono uppercase placeholder:text-cream/35 focus-visible:border-cream focus-visible:outline-2 focus-visible:outline-orange";

const COST = "grid gap-3 text-[14px] [&>div]:flex [&>div]:items-baseline [&>div]:justify-between [&_dt]:tracking-[.12em] [&_dt]:uppercase [&_dd]:text-[17px]";

export default function Kit() {
  const [yarn, setYarn] = useState(0);
  const [perPlayer, setPerPlayer] = useState(false);
  const [initials, setInitials] = useState("");
  const [size, setSize] = useState<Size>("M");
  const [amount, setAmount] = useState(200);
  const [payInFull, setPayInFull] = useState(false);
  const [players, setPlayers] = useState<Player[]>(() => Array.from({ length: 10 }, (_, id) => ({ id, initials: "", size: "M", pairs: 10 })));
  const nextId = useRef(players.length);
  const review = useRef<HTMLDialogElement>(null);

  const change = (id: number, part: Partial<Player>) => setPlayers((all) => all.map((p) => (p.id === id ? { ...p, ...part } : p)));
  const color = t.yarns[yarn];
  const pairs = perPlayer ? players.reduce((sum, p) => sum + p.pairs, 0) : amount;
  const top = TIERS[TIERS.length - 1].pairs;
  const pairsText = `${pairs}${!perPlayer && amount === top ? "+" : ""} ${t.pairs}`;
  const cost = price(pairs, payInFull);
  const onSock = perPlayer ? players.find((p) => p.initials)?.initials ?? "" : initials;

  const rows: [string, string][] = [
    [t.parts.yarn, color.name],
    [t.parts.order, perPlayer ? t.order.player.title : t.order.same.title],
    ...(perPlayer
      ? players.map((p, i): [string, string] => [`${t.player} ${i + 1}`, `${p.initials || t.notSet}, ${p.size}, ${p.pairs} ${t.pairs}`])
      : [[t.parts.initials, initials || t.notSet], [t.parts.size, `${size} (${t.sizes[size]})`]] as [string, string][]),
    [t.parts.amount, `${pairsText} × ${euro(cost.each)}`],
    [t.parts.payment, payInFull ? t.payment.full.title : t.payment.deposit.title],
  ];
  // shortcut: the visitor's own email app sends the order, replace this with a form service once there is one
  const send = (details: string[]) => {
    location.assign(mail(t.subject, [...rows.map((row) => row.join(": ")), `${t.total}: ${euro(cost.total)}`, "", ...details]));
  };

  const totals = (
    <>
      {payInFull && <div><dt className="text-cream/65">{t.saved}</dt><dd>−{euro(cost.saved)}</dd></div>}
      <div className="border-t border-cream/25 pt-3"><dt>{t.total}</dt><dd className="text-[25px]! font-bold" aria-live="polite">{euro(cost.total)}</dd></div>
      {!payInFull && <div><dt className="text-cream/65">{t.deposit}</dt><dd className="text-orange">{euro(cost.deposit)}</dd></div>}
    </>
  );

  const back = (children: ReactNode, className: string, label?: string) => (
    // a full page load on purpose: the intro and the hero start only once per load
    // eslint-disable-next-line @next/next/no-html-link-for-pages
    <a href="/#intro" aria-label={label} className={`outline-offset-4 focus-visible:outline-2 focus-visible:outline-orange ${className}`}>{children}</a>
  );

  return (
    <main className="grid grid-cols-[58fr_42fr] bg-tech phone:grid-cols-1">
      <div className="sticky top-0 h-svh overflow-hidden bg-night phone:relative phone:h-[54svh]">
        <KitPreview color={color.hex} initials={onSock} label={`${t.preview} ${color.name}${onSock ? `, ${onSock}` : ""}`} />
        <div className="absolute inset-x-0 top-0 flex items-center gap-7 bg-linear-to-b from-night/85 to-transparent px-10 pt-7 pb-14 phone:px-5 phone:pt-5">
          {back(<Logo className="w-[70px]" />, "", content.brand)}
          <span className="label text-[13px] text-cream/70 phone:hidden">{t.room}</span>
          {back(<>{t.back} <span aria-hidden>→</span></>, "foot-link label ml-auto text-[13px] text-cream/80")}
        </div>
      </div>

      <div className="flex min-h-svh flex-col border-l border-cream/15 phone:border-0">
        <div className="flex-1 px-(--side) pt-14 [--side:min(64px,3.33vw)] phone:pt-9 phone:[--side:20px]">
          <h1 className="headline text-[min(4vw,76px)] phone:text-[13vw]"><Sweep to="cream" auto>{t.title}</Sweep></h1>
          <p className="mt-3 mb-9 text-[18px] text-cream/65">
            {t.from} <strong className="font-semibold text-cream">{euro(TIERS[TIERS.length - 1].cents)} / {t.pair}</strong> · {t.minimum} {MINIMUM} {t.pairs}
          </p>

          <Part title={t.parts.yarn} value={color.name}>
            <input
              type="range" min={0} max={t.yarns.length - 1} value={yarn} onChange={(e) => setYarn(+e.target.value)}
              aria-label={t.parts.yarn} aria-valuetext={color.name} className="yarn"
              style={{
                "--pick": color.hex,
                "--strip": t.yarns.map((y, i, all) => `${y.hex} ${(i / all.length) * 100}% ${((i + 1) / all.length) * 100}%`).join(","),
              } as React.CSSProperties}
            />
            <p className="mt-5 text-[16px]/[1.7] text-cream/60">
              {t.yarnNote} <a href={mail(t.yarnSubject)} className="text-cream underline underline-offset-4 hover:text-orange">{t.yarnLink}</a>
            </p>
          </Part>

          <Part title={t.parts.order} value={perPlayer ? t.order.player.title : t.order.same.title}>
            <Cards legend={t.parts.order}>
              <Card name="order" checked={!perPlayer} onPick={() => setPerPlayer(false)} title={t.order.same.title}>{t.order.same.note}</Card>
              <Card name="order" checked={perPlayer} onPick={() => setPerPlayer(true)} title={t.order.player.title}>{t.order.player.note}</Card>
            </Cards>
          </Part>

          {perPlayer ? (
            <Part title={t.parts.roster} value={`${players.length} ${t.players}`}>
              <ul className="grid gap-2">
                {players.map((p, i) => (
                  <li key={p.id} className="grid grid-cols-[2ch_1fr_1fr_1fr_44px] items-center gap-2" role="group" aria-label={`${t.player} ${i + 1}`}>
                    <span className="font-mono text-[13px] text-cream/60" aria-hidden>{i + 1}</span>
                    <input className={`${FIELD} min-w-0`} value={p.initials} placeholder={t.sample} aria-label={t.parts.initials} autoComplete="off" onChange={(e) => change(p.id, { initials: toInitials(e.target.value) })} />
                    <select className={`${FIELD} min-w-0 bg-tech!`} value={p.size} aria-label={t.parts.size} onChange={(e) => change(p.id, { size: e.target.value as Size })}>
                      {SIZES.map((s) => <option key={s}>{s}</option>)}
                    </select>
                    <input
                      className={`${FIELD} min-w-0`} type="number" min={1} max={999} value={p.pairs || ""} aria-label={t.parts.amount}
                      onChange={(e) => change(p.id, { pairs: Math.min(999, Math.max(0, Math.floor(+e.target.value) || 0)) })}
                    />
                    <button type="button" className="h-11 cursor-pointer text-[20px] text-cream/60 hover:text-orange focus-visible:outline-2 focus-visible:outline-orange disabled:invisible" disabled={players.length === 1} aria-label={`${t.remove} ${i + 1}`} onClick={() => setPlayers((all) => all.filter((o) => o.id !== p.id))}>×</button>
                  </li>
                ))}
              </ul>
              <button type="button" className="label mt-4 cursor-pointer text-[12px] text-cream hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange" onClick={() => setPlayers((all) => [...all, { id: nextId.current++, initials: "", size: "M", pairs: 10 }])}>+ {t.add}</button>
            </Part>
          ) : (
            <>
              <Part title={t.parts.initials} optional value={initials || t.typeYours}>
                <label className="label block text-[12px] text-cream/60">
                  <span className="block pb-4">{t.initialsNote}</span>
                  <input
                    value={initials} onChange={(e) => setInitials(toInitials(e.target.value))} placeholder={t.sample} autoComplete="off"
                    className="h-[92px] w-[212px] rounded-xl border border-dashed border-cream/40 bg-transparent text-center font-mono text-[44px] font-bold tracking-[.15em] text-cream uppercase placeholder:text-cream/30 focus-visible:border-cream focus-visible:outline-2 focus-visible:outline-orange"
                  />
                </label>
              </Part>
              <Part title={t.parts.size} value={size}>
                <Cards legend={t.parts.size}>
                  {SIZES.map((s) => <Card key={s} name="size" checked={size === s} onPick={() => setSize(s)} title={s}>{t.sizes[s]}</Card>)}
                </Cards>
              </Part>
              <Part title={t.parts.amount} value={pairsText}>
                <Cards legend={t.parts.amount} three>
                  {TIERS.map((tier) => (
                    <Card key={tier.pairs} name="amount" checked={amount === tier.pairs} onPick={() => setAmount(tier.pairs)} title={`${tier.pairs}${tier.pairs === top ? "+" : ""} ${t.pairs}`} badge={tier.pairs === 200 ? t.popular : undefined}>
                      <b className="font-mono text-[15px] font-medium text-cream">{euro(tier.cents)}</b> / {t.pair}
                    </Card>
                  ))}
                </Cards>
              </Part>
            </>
          )}

          <Part title={t.parts.payment} value={payInFull ? t.payment.full.title : t.payment.deposit.title}>
            <Cards legend={t.parts.payment}>
              <Card name="payment" checked={payInFull} onPick={() => setPayInFull(true)} title={t.payment.full.title}>{t.payment.full.note}</Card>
              <Card name="payment" checked={!payInFull} onPick={() => setPayInFull(false)} title={t.payment.deposit.title}>{t.payment.deposit.note}</Card>
            </Cards>
          </Part>
        </div>

        {/* stays at the bottom of the screen, unless the screen is too low for it */}
        <section aria-label={t.summary} className="sticky bottom-0 border-t border-cream/25 bg-tech px-(--side) pt-6 pb-8 font-mono [--side:min(64px,3.33vw)] phone:static phone:[--side:20px] [@media(height<720px)]:static">
          <dl className={COST}>
            <div><dt className="text-cream/65">{pairsText} × {euro(cost.each)}</dt><dd>{euro(cost.sum)}</dd></div>
            {totals}
          </dl>
          <div className="mt-5 [&>.btn]:flex [&>.btn]:w-full [&>.btn]:justify-center" aria-live="polite">
            {pairs < MINIMUM
              ? <p className="flex h-[57px] items-center justify-center rounded-[4px] border border-orange px-4 text-center text-[14px] text-orange">{t.tooFew(MINIMUM - pairs)}</p>
              : <Button onClick={() => review.current?.showModal()}>{t.request}</Button>}
          </div>
          <p className="label mt-5 text-center text-[11px]/[1.6] text-cream/60">{t.noPayment}</p>
        </section>
      </div>
      <KitReview ref={review} rows={rows} cost={<dl className={COST}>{totals}</dl>} onSend={send} />
    </main>
  );
}
