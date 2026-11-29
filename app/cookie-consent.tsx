"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useLanguage, type Language } from "./locale-provider";

type ConsentValue = "accepted" | "rejected" | null;

type CookieConsentContextValue = {
  consent: ConsentValue;
  analytics: boolean;
  save: (maps: boolean, analytics: boolean) => void;
  isReady: boolean;
  accept: () => void;
  reject: () => void;
  canSendAnalytics: () => boolean;
  storageUnavailable: boolean;
};

export const COOKIE_CONSENT_KEY = "bar-da-luciano-cookie-consent-v2";

export const PRIVACY_VERSION = "2026-11-30.1";
type Preferences = { maps: boolean; analytics: boolean; recordedAt: string; policyVersion: string };

export function createPreferences(maps: boolean, analytics: boolean): Preferences {
  return { maps, analytics, recordedAt: new Date().toISOString(), policyVersion: PRIVACY_VERSION };
}

export function readPreferences(): Preferences | null {
  try {
    const saved = JSON.parse(window.localStorage.getItem(COOKIE_CONSENT_KEY) || "null");
    if (!saved || typeof saved.maps !== "boolean" || typeof saved.analytics !== "boolean") return null;
    // Preserve a previous refusal, without inventing its date or collecting a new consent.
    if (!saved.maps && !saved.analytics) return saved;
    if (saved.policyVersion !== PRIVACY_VERSION || typeof saved.recordedAt !== "string" || !Number.isFinite(Date.parse(saved.recordedAt))) return null;
    return saved;
  } catch { return null; }
}

const CookieConsentContext = createContext<CookieConsentContextValue | null>(null);

const COOKIE_COPY: Record<
  Language,
  {
    title: string;
    body: string;
    accept: string;
    reject: string;
    settings: string;
    privacy: string;
    analytics: string;
    maps: string;
    customize: string;
    rejectBoth: string;
    storageNotice: string;
    dismiss: string;
  }
> = {
  it: {
    title: "Preferenze cookie",
    body: "Usiamo strumenti tecnici necessari. Con il tuo consenso attiviamo Vercel Web Analytics per contare le visite e Google Maps per mostrare la mappa. Puoi rifiutare oppure accettare entrambi. Le preferenze dettagliate sono nella pagina Privacy.",
    accept: "Accetto",
    reject: "Rifiuta",
    settings: "Preferenze cookie",
    privacy: "Privacy",
    analytics: "Statistiche (Vercel)",
    maps: "Mappa (Google Maps)",
    customize: "Personalizza",
    rejectBoth: "Rifiuta entrambi",
    storageNotice: "Il browser non permette di salvare le preferenze. I servizi facoltativi restano disattivati in questa pagina. Riprova o cancella i dati del sito nel browser.",
    dismiss: "Chiudi avviso",
  },
  en: {
    title: "Cookie preferences",
    body: "We use necessary technical tools. With your consent, we enable Vercel Web Analytics to measure visits and Google Maps to show the map. You can reject or accept both. Detailed preferences are on the Privacy page.",
    accept: "Accept",
    reject: "Reject",
    settings: "Cookie preferences",
    privacy: "Privacy",
    analytics: "Statistics (Vercel)",
    maps: "Map (Google Maps)",
    customize: "Customise",
    rejectBoth: "Reject both",
    storageNotice: "Your browser cannot save your preferences. Optional services remain disabled on this page. Try again or clear this site’s browser data.",
    dismiss: "Dismiss notice",
  },
  fr: {
    title: "Préférences de cookies",
    body: "Nous utilisons des outils techniques nécessaires. Avec votre accord, Vercel Web Analytics mesure les visites et Google Maps affiche la carte. Vous pouvez accepter ou refuser les deux. Les préférences détaillées sont sur la page Confidentialité.",
    accept: "Accepter",
    reject: "Refuser",
    settings: "Préférences de cookies",
    privacy: "Confidentialité",
    analytics: "Statistiques (Vercel)",
    maps: "Carte (Google Maps)",
    customize: "Personnaliser",
    rejectBoth: "Refuser les deux",
    storageNotice: "Le navigateur ne permet pas d’enregistrer vos préférences. Les services facultatifs restent désactivés sur cette page. Réessayez ou effacez les données de ce site dans le navigateur.",
    dismiss: "Fermer l’avis",
  },
  de: {
    title: "Cookie-Einstellungen",
    body: "Wir verwenden notwendige technische Dienste. Mit Ihrer Zustimmung misst Vercel Web Analytics Besuche und Google Maps zeigt die Karte. Sie können beide akzeptieren oder ablehnen. Detaillierte Einstellungen finden Sie unter Datenschutz.",
    accept: "Akzeptieren",
    reject: "Ablehnen",
    settings: "Cookie-Einstellungen",
    privacy: "Datenschutz",
    analytics: "Statistik (Vercel)",
    maps: "Karte (Google Maps)",
    customize: "Anpassen",
    rejectBoth: "Beide ablehnen",
    storageNotice: "Dein Browser kann die Einstellungen nicht speichern. Optionale Dienste bleiben auf dieser Seite deaktiviert. Versuche es erneut oder lösche die Browserdaten dieser Website.",
    dismiss: "Hinweis schließen",
  },
  es: {
    title: "Preferencias de cookies",
    body: "Usamos herramientas técnicas necesarias. Con tu consentimiento, Vercel Web Analytics mide las visitas y Google Maps muestra el mapa. Puedes aceptar o rechazar ambos. Las preferencias detalladas están en Privacidad.",
    accept: "Aceptar",
    reject: "Rechazar",
    settings: "Preferencias de cookies",
    privacy: "Privacidad",
    analytics: "Estadísticas (Vercel)",
    maps: "Mapa (Google Maps)",
    customize: "Personalizar",
    rejectBoth: "Rechazar ambos",
    storageNotice: "El navegador no permite guardar las preferencias. Los servicios opcionales permanecen desactivados en esta página. Inténtalo de nuevo o borra los datos de este sitio en el navegador.",
    dismiss: "Cerrar aviso",
  },
};

export function CookieConsentProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState<{ maps: boolean; analytics: boolean } | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [storageUnavailable, setStorageUnavailable] = useState(false);
  const activePreferences = useRef<Preferences | null>(null);
  const applyPreferences = useCallback((next: Preferences | null, reloadOnRevocation: boolean) => {
    const analyticsRevoked = activePreferences.current?.analytics === true && next?.analytics !== true;
    // Update the event gate before rendering or reloading, including when storage is blocked.
    activePreferences.current = next;
    setPreferences(next);
    if (analyticsRevoked && reloadOnRevocation) window.location.reload();
  }, []);
  useEffect(() => {
    const id = window.setTimeout(() => {
      applyPreferences(readPreferences(), false);
      setIsReady(true);
    }, 0);
    const sync = (event: StorageEvent) => {
      if (event.key !== null && event.key !== COOKIE_CONSENT_KEY) return;
      setStorageUnavailable(false);
      applyPreferences(readPreferences(), true);
    };
    window.addEventListener("storage", sync);
    return () => { window.clearTimeout(id); window.removeEventListener("storage", sync); };
  }, [applyPreferences]);
  const canSendAnalytics = useCallback(() => {
    if (activePreferences.current?.analytics !== true) return false;
    return readPreferences()?.analytics === true;
  }, []);
  const value = useMemo<CookieConsentContextValue>(() => {
    const save = (maps: boolean, analytics: boolean) => {
      const next = createPreferences(maps, analytics);
      let persisted = true;
      try { window.localStorage.setItem(COOKIE_CONSENT_KEY, JSON.stringify(next)); } catch {
        persisted = false;
        // Removing an older positive choice can still work when writes fail because storage is full.
        try { window.localStorage.removeItem(COOKIE_CONSENT_KEY); } catch { /* The in-memory gate still blocks events. */ }
      }
      setStorageUnavailable(!persisted);
      // A successful revocation reload removes the already loaded script and its listeners.
      // If saving fails, keep the in-memory refusal and avoid reloading into an older saved choice.
      applyPreferences(persisted ? next : createPreferences(false, false), persisted);
    };
    return {
      consent: preferences === null ? null : preferences.maps ? "accepted" : "rejected",
      analytics: preferences?.analytics === true,
      isReady,
      save,
      // The button on the map authorizes only Google Maps.
      accept: () => save(true, preferences?.analytics === true),
      reject: () => save(false, false),
      canSendAnalytics,
      storageUnavailable,
    };
  }, [preferences, isReady, storageUnavailable, applyPreferences, canSendAnalytics]);
  return <CookieConsentContext.Provider value={value}>{children}<CookieBanner /><CookieStorageNotice key={storageUnavailable ? "unavailable" : "available"} /></CookieConsentContext.Provider>;
}

export function useCookieConsent() {
  const ctx = useContext(CookieConsentContext);
  if (!ctx) {
    throw new Error("useCookieConsent must be used within CookieConsentProvider");
  }
  return ctx;
}

export function CookieSettingsButton() {
  const { lang } = useLanguage();
  const copy = COOKIE_COPY[lang];

  return (
    <Link
      href="/privacy#preferenze"
      className="text-neutral-600 transition hover:text-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-4"
    >
      {copy.settings}
    </Link>
  );
}

function CookieStorageNotice() {
  const { storageUnavailable } = useCookieConsent();
  const { lang } = useLanguage();
  const [dismissed, setDismissed] = useState(false);
  if (!storageUnavailable || dismissed) return null;
  const copy = COOKIE_COPY[lang];
  return <div role="status" className="fixed inset-x-4 bottom-4 z-[90] mx-auto flex max-w-xl items-start gap-4 rounded-lg border border-neutral-300 bg-white p-4 text-sm text-neutral-800 shadow-lg">
    <p>{copy.storageNotice}</p>
    <button type="button" onClick={() => setDismissed(true)} aria-label={copy.dismiss} className="shrink-0 rounded px-2 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2">×</button>
  </div>;
}

function CookieBanner() {
  const { consent, isReady, save, reject } = useCookieConsent();
  const { lang } = useLanguage();
  const copy = COOKIE_COPY[lang];

  if (!isReady || consent !== null) {
    return null;
  }

  return (
    <div role="region" aria-labelledby="cookie-preferences-title" className="fixed inset-x-0 bottom-0 z-[80] max-h-[85svh] overflow-y-auto border-t border-neutral-200 bg-white shadow-[0_-16px_40px_rgba(17,17,17,0.12)]">
      <div className="mx-auto flex max-w-5xl flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="max-w-2xl">
          <h2 id="cookie-preferences-title" className="text-base font-semibold text-neutral-900">
            {copy.title}
          </h2>
          <p className="mt-1 text-sm leading-6 text-neutral-600">
            {copy.body}{" "}
            <Link href="/privacy" className="font-semibold text-neutral-900 underline underline-offset-4">
              {copy.privacy}
            </Link>
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={reject}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {copy.reject}
          </button>
          <button
            type="button"
            onClick={() => save(true, true)}
            className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            {copy.accept}
          </button>
          <Link href="/privacy#preferenze" className="rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2">{copy.customize}</Link>
        </div>
      </div>
    </div>
  );
}

export function DetailedCookiePreferences() {
  const { consent, analytics, isReady, save, reject, storageUnavailable } = useCookieConsent();
  const { lang } = useLanguage();
  const copy = COOKIE_COPY[lang];
  if (!isReady) return null;
  return (
    <div className="mt-4 flex flex-col gap-4">
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={analytics} onChange={event => save(consent === "accepted", event.target.checked)} className="h-5 w-5 accent-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2" />
        {copy.analytics}
      </label>
      <label className="flex items-center gap-3">
        <input type="checkbox" checked={consent === "accepted"} onChange={event => save(event.target.checked, analytics)} className="h-5 w-5 accent-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2" />
        {copy.maps}
      </label>
      <button type="button" onClick={reject} className="self-start rounded-lg border border-neutral-300 px-4 py-2 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-50 focus-visible:outline-2 focus-visible:outline-offset-2">{copy.rejectBoth}</button>
      {storageUnavailable && <p role="status" className="text-sm text-neutral-700">{copy.storageNotice}</p>}
    </div>
  );
}
