"use client";
import { useLayoutEffect, useState, type ComponentProps, type ReactNode, type RefObject } from "react";
import Button from "@/components/Button";
import { content } from "@/content";

const t = content.kit.review;

function Field({ label, ...input }: { label: string } & ComponentProps<"input">) {
  return (
    <label className="label block text-[13px] text-cream/65">
      {label}
      <input
        required maxLength={120} {...input}
        className="mt-2.5 block h-[60px] w-full border border-cream/30 bg-cream/6 px-5 font-sans text-[19px] tracking-normal text-cream normal-case placeholder:text-cream/40 focus-visible:border-cream focus-visible:outline-2 focus-visible:outline-orange"
      />
    </label>
  );
}

type Props = { ref: RefObject<HTMLDialogElement | null>; rows: [string, string][]; cost: ReactNode; onSend: (details: string[]) => void };

/** The last step: who is asking, next to what they chose. */
export default function KitReview({ ref, rows, cost, onSend }: Props) {
  const [opened, setOpened] = useState(false);
  // Left with the back arrow: Next.js keeps this page hidden, and an open dialog would lock the scrolling of the next one.
  useLayoutEffect(() => {
    const dialog = ref.current!;
    return () => dialog.close();
  }, [ref]);
  return (
    <dialog
      data-lenis-prevent // or the wheel scrolls the page under it
      ref={ref} aria-labelledby="review-title" onClose={() => setOpened(false)}
      className="kit-review m-auto max-h-[92svh] w-[min(1366px,92vw)] max-w-none overflow-y-auto overscroll-contain border border-cream/20 bg-tech text-cream phone:m-0 phone:h-svh phone:max-h-none phone:w-full phone:border-0"
    >
      <div className="grid grid-cols-[11fr_10fr] phone:grid-cols-1">
        <form
          className="p-[min(64px,4vw)] phone:px-5 phone:py-7"
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            onSend([`${t.name}: ${data.get("name")}`, `${t.email}: ${data.get("email")}`, `${t.phone}: ${data.get("phone")}`]);
            setOpened(true);
          }}
        >
          <button type="button" onClick={() => ref.current?.close()} className="label cursor-pointer text-[13px] text-cream/70 hover:text-orange focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange">
            <span aria-hidden>←</span> {t.edit}
          </button>
          <h2 id="review-title" className="headline mt-7 text-[min(4vw,68px)] phone:text-[13vw]">{t.title}</h2>
          <p className="mt-4 text-[18px]/[1.6] text-cream/65">{t.lead}</p>

          <div className="mt-9 grid gap-6">
            <Field label={t.name} name="name" autoComplete="name" />
            <Field label={t.email} name="email" type="email" autoComplete="email" />
            <Field label={t.phone} name="phone" type="tel" autoComplete="tel" placeholder={t.phoneSample} pattern="[+0-9][0-9 .\-\(\)\/]{5,}" title={t.phoneHelp} />
            <div className="flex gap-3.5 text-[16px]/[1.6] text-cream/85">
              <input id="review-consent" type="checkbox" required className="mt-0.5 size-6 flex-none cursor-pointer accent-orange focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-orange" />
              <p>
                <label htmlFor="review-consent" className="cursor-pointer">{t.consent}</label>{" "}
                <a href={t.privacyHref} target="_blank" className="text-cream underline underline-offset-4 hover:text-orange">{t.privacy}</a>
              </p>
            </div>
          </div>

          <div className="mt-7 [&>.btn]:w-full [&>.btn]:justify-center"><Button>{t.send}</Button></div>
          <p role="status" className="mt-4 text-[15px]/[1.6] text-peach empty:hidden">{opened ? t.opened : ""}</p>
        </form>

        <section aria-labelledby="review-setup" className="flex flex-col border-l border-cream/20 bg-[#261D14] p-[min(59px,4vw)] font-mono phone:border-t phone:border-l-0 phone:px-5 phone:py-8">
          <h3 id="review-setup" className="label text-[14px] text-orange">{t.setup}</h3>
          <dl className="mt-7 mb-10 grid gap-4">
            {rows.map(([name, value]) => (
              <div key={name} className="flex items-baseline justify-between gap-5">
                <dt className="label text-[13px] text-cream/65">{name}</dt>
                <dd className="text-right text-[17px]">{value}</dd>
              </div>
            ))}
          </dl>
          {cost}
          <p className="mt-auto pt-10 font-sans text-[15px]/[1.6] text-cream/65">{t.note}</p>
        </section>
      </div>
    </dialog>
  );
}
