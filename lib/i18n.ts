import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import resourcesToBackend from "i18next-resources-to-backend";

export const defaultLocale = "th" as const;
export const supportedLocales = ["th", "en"] as const;
export type Locale = (typeof supportedLocales)[number];

if (!i18n.isInitialized) {
  void i18n
    .use(initReactI18next)
    .use(
      resourcesToBackend(
        (language: string, namespace: string) =>
          import(`../messages/${language}/${namespace}.json`)
      )
    )
    .init({
      lng: defaultLocale,
      fallbackLng: "en",
      supportedLngs: supportedLocales,
      defaultNS: "common",
      ns: ["common", "validation", "errors"],
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
}

export default i18n;
