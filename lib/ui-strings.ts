// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.

/** Every string the site's code uses, in the primary language. */
const primary = {
  skipToContent: "Skip to content",
  brandName: "OC Maker",
  brandTagline: "Draw a full-body OC from seven hand-drawn layers, free in your browser.",
  menuOpen: "Menu",
  menuClose: "Close",
  navLabel: "Main navigation",
  footerPages: "Pages",
  footerLegal: "Legal",
  footerHome: "Home",
  footerPricing: "Pricing",
  footerContact: "Contact",
  footerRefund: "Refund policy",
  footerPrivacy: "Privacy policy",
  footerTerms: "Terms of use",
  footerCookies: "Cookie policy",
  footerNote: "Every character is drawn in your browser. No account is needed to build one or export the free PNG.",

  toolName: "Layered character studio",
  toolCanvasLabel: "Character preview on a transparent background",
  toolSheetLabel: "Character sheet pins",
  toolLayersLabel: "Character layers",
  toolLock: "Lock {layer}",
  toolUnlock: "Unlock {layer}",
  toolLocked: "Locked",
  toolUnlocked: "Unlocked",
  toolOptionGroup: "Choose {layer}",
  toolColorGroup: "Choose {layer} colour",
  toolTrimGroup: "Choose outfit trim colour",
  toolTrimLabel: "Trim",
  toolHairstyle: "Hairstyle",
  toolRandomizeRest: "Randomise rest",
  toolRandomizeHint: "Lock the layers you want to keep, then roll the rest.",
  toolUndo: "Undo",
  toolReset: "Reset",
  toolDownloadPng: "Download transparent PNG",
  toolDownloadSheet: "Download character sheet",
  toolPngName: "oc-transparent-1024.png",
  toolSheetName: "oc-character-sheet.txt",
  toolStatusReady: "Pick layers on the right – your character updates here.",
  toolStatusRandomized: "Randomised the unlocked layers. {n} locked.",
  toolStatusUndone: "Undid one change.",
  toolStatusReset: "Reset to the starting character.",
  toolStatusLocked: "Locked {layer}. Randomise rest keeps it.",
  toolStatusUnlocked: "Unlocked {layer}.",
  toolStatusExportedPng: "Exported {name} (1024 × 1024, transparent).",
  toolStatusExportedSheet: "Exported {name} with your picks.",
  toolStatusSavedLocal: "Your picks are kept in this browser until you reset.",
  toolExportTitle: "Your character is ready",
  toolExportBody: "The PNG has a transparent background at 1024 × 1024, and the character sheet lists every pick.",
  toolSampleLabel: "Sample character",
  toolTrySample: "Load the sample character",
  toolSampleLoaded: "Loaded the sample character – change anything you like.",
  toolUndoLabel: "Undo last change",
  toolResetLabel: "Reset character",
  toolColorSelected: "Selected",
  toolPricingLine: "Free export: 1024 × 1024 transparent PNG. Pro adds 2048 px, expression packs and 30 saved characters.",
  toolError: "Something went wrong while drawing. Reload the page and try again.",
  toolErrorExport: "The download could not be created. Try again in this browser tab.",

  contactName: "Name",
  contactEmail: "Email",
  contactMessage: "Message",
  contactSend: "Send message",
  contactSending: "Sending…",
  contactSent: "Thanks — your message was stored. We reply to the email you gave.",
  contactError: "Your message could not be sent just now. Check your connection and try again.",
  contactMissing: "Please fill in your email and message first.",
  contactEmailPlaceholder: "you@example.com",
  contactMessagePlaceholder: "What happened, and which page were you on?",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.toolErrorTooLarge, { limit: "50 MB" }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}
