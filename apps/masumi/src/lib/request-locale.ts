// The locale of the page being rendered, set once by the /de routes and
// read by the content loaders as their default. Per request: React's
// cache() gives every server render its own store.
import { cache } from "react";
import { DEFAULT_LOCALE, type Locale } from "./i18n";

const store = cache(() => ({ locale: DEFAULT_LOCALE as Locale }));
export const setRequestLocale = (locale: Locale): void => {
  store().locale = locale;
};
export const getRequestLocale = (): Locale => store().locale;
