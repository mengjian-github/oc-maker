"use client";

// The provider returns to the site's own pricing page. A yearly plan may
// now be hidden behind the default monthly switch. Reveal its existing
// terms and button only. A return query is neither an order nor a price.
import { useEffect, useRef, useState, type ReactNode } from "react";

const hints: Record<string, string> = {
  en: "To try again, review this plan and its price.",
  zh: "如需重试，请先确认这个套餐和价格。",
  ja: "再試行する前に、このプランと料金をご確認ください。",
  ko: "다시 시도하려면 이 요금제와 가격을 확인하세요.",
  es: "Antes de volver a intentarlo, revisa este plan y su precio.",
  pt: "Confira este plano e o preço antes de tentar novamente.",
  fr: "Vérifiez cette offre et son prix avant de réessayer.",
  de: "Prüfe diesen Tarif und den Preis vor einem erneuten Versuch.",
  it: "Prima di riprovare, controlla questo piano e il prezzo.",
  nl: "Controleer dit abonnement en de prijs voordat je het opnieuw probeert.",
  ru: "Перед повторной попыткой проверьте тариф и цену.",
  pl: "Przed kolejną próbą sprawdź ten plan i jego cenę.",
  tr: "Tekrar denemeden önce bu planı ve fiyatı kontrol edin.",
  id: "Periksa paket dan harganya sebelum mencoba lagi.",
  vi: "Kiểm tra gói này và giá trước khi thử lại.",
  th: "ตรวจสอบแพ็กเกจและราคาก่อนลองอีกครั้ง",
  ar: "راجع هذه الباقة وسعرها قبل إعادة المحاولة.",
  hi: "दोबारा कोशिश करने से पहले यह प्लान और इसकी कीमत जाँच लें।",
};

const tag = /^[a-z0-9][a-z0-9_.-]{0,39}$/i;

// First-party funnel steps (Plausible) for the Shipsite plan cards:
// paywall_viewed once per session when a card enters the viewport;
// purchase_clicked and checkout_started (the checkout anchor's navigation is
// the session request) deduplicated for 2 seconds per click.
const FUNNEL_KEY = "shipsite_funnel:";
type PlausibleFn = (name: string, options?: { props?: Record<string, string> }) => void;
const funnelPageFired = new Map<string, number>();

function trackFunnel(name: string): void {
  if (typeof window === "undefined") return;
  let store: Storage | null = null;
  try { store = window.sessionStorage; } catch { /* the in-page map below */ }
  let previous = 0;
  try { previous = Number(store?.getItem(FUNNEL_KEY + name) || 0); } catch { previous = funnelPageFired.get(name) ?? 0; }
  const now = Date.now();
  if (name === "paywall_viewed" ? previous > 0 : now - previous < 2000) return;
  try { store?.setItem(FUNNEL_KEY + name, String(now)); } catch { funnelPageFired.set(name, now); }
  const plausible = (window as unknown as { plausible?: PlausibleFn }).plausible;
  if (typeof plausible === "function") plausible(name, { props: { moment: "page" } });
}

function matches(link: HTMLAnchorElement, plan: string, offer: string | null): boolean {
  if (link.closest("[hidden],[inert],[aria-hidden=true],[disabled],[aria-disabled=true]")) return false;
  let url: URL;
  try { url = new URL(link.href); } catch { return false; }
  const q = url.searchParams;
  if (url.origin !== location.origin || !/^\/api\/pay\/checkout\/?$/.test(url.pathname)
    || q.getAll("plan").length !== 1 || q.get("plan") !== plan || q.getAll("offer").length > 1) return false;
  if ([link.dataset.product, ...q.getAll("product")].some((id) => id !== undefined && id !== plan)) return false;
  const ids = [q.get("offer"), link.dataset.offer, link.dataset.shipsiteOffer].filter((id) => id != null);
  // Without an offer on the return we can only restore the ordinary plan.
  return (offer === null || ids.length > 0) && ids.every((id) => id === (offer ?? plan));
}

export function ShipsitePlanAction({ children }: { children: ReactNode }) {
  const action = useRef<HTMLDivElement>(null);
  const [hint, setHint] = useState("");
  useEffect(() => {
    const q = new URLSearchParams(location.search);
    if (q.getAll("checkout").length !== 1 || !["canceled", "failed"].includes(q.get("checkout") ?? "")) return;
    const plan = q.get("plan"), offer = q.get("offer");
    if (!plan || !tag.test(plan) || q.getAll("plan").length !== 1 || q.getAll("offer").length > 1 || (offer !== null && !tag.test(offer))) return;
    const box = action.current;
    const wrap = box?.closest(".ss-plans-wrap");
    if (!box || !wrap || document.querySelector("[data-shipsite-checkout-retry]")) return;
    const links = Array.from(document.querySelectorAll<HTMLAnchorElement>(".ss-plan-action a[href]"))
      .filter((link) => matches(link, plan, offer));
    if (links.length !== 1 || !box.contains(links[0])) return;
    const period = box.closest<HTMLElement>(".ss-plan")?.dataset.billing;
    const switcher = wrap.querySelector(".ss-plan-periods");
    if (period && switcher) {
      const radios = Array.from(switcher.querySelectorAll<HTMLInputElement>('input[type="radio"][name="ss-billing"]'));
      const target = radios.find((radio) => radio.value === period);
      // Never override a visitor who already picked another period while the page hydrated.
      if (!target || target.matches(":disabled") || radios.some((radio) => radio.checked && !radio.defaultChecked && radio !== target)) return;
      if (document.querySelectorAll(".ss-plan-periods").length > 1) return;
      target.checked = true;
    }
    const lang = document.documentElement.lang.toLowerCase().split("-")[0] ?? "";
    if (Object.hasOwn(hints, lang)) setHint(hints[lang]);
  }, []);
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!target?.closest("a[data-shipsite-checkout], a[href*='/api/pay/checkout']")) return;
      trackFunnel("purchase_clicked");
      trackFunnel("checkout_started");
    };
    document.addEventListener("click", onClick, true);
    const cards = Array.from(document.querySelectorAll(".ss-plan"));
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver === "function" && cards.length) {
      io = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) { trackFunnel("paywall_viewed"); io?.disconnect(); }
      }, { threshold: 0.4 });
      cards.forEach((card) => io?.observe(card));
    }
    return () => { document.removeEventListener("click", onClick, true); io?.disconnect(); };
  }, []);
  return <div className="ss-plan-action" ref={action}>
    {hint ? <p data-shipsite-checkout-retry="" role="status" className="ss-plan-terms">{hint}</p> : null}
    {children}
  </div>;
}
