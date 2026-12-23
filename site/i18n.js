import { catalogs, romanizedDistricts } from "./translations.js";

function supportedLocale(language) {
  const tag = language?.toLowerCase();
  if (!tag) return undefined;
  const [base, ...subtags] = tag.split("-");
  if (base === "zh") {
    if (subtags.includes("hant")) return "zh-Hant";
    if (subtags.includes("hans")) return "zh-Hans";
    return subtags.some((part) => ["tw", "hk", "mo"].includes(part)) ? "zh-Hant" : "zh-Hans";
  }
  if (base === "pt") return "pt-BR";
  if (base === "tl") return "fil";
  return Object.hasOwn(catalogs, base) ? base : undefined;
}

export function browserLocale(languages) {
  return languages.map(supportedLocale).find(Boolean) ?? "ja";
}

const languageKey = "tomi-garbage-calendar.language";
const languageOptions = Object.entries(catalogs);
const pageUrl = new URL(window.location.href);
let preference = pageUrl.searchParams.get("lang");
if (!preference) {
  try {
    preference = localStorage.getItem(languageKey);
  } catch {
    // The URL can still carry the language choice when storage is blocked.
  }
}
const selectedLanguage = supportedLocale(preference) ?? "auto";
export const locale = selectedLanguage === "auto"
  ? browserLocale(navigator.languages?.length ? navigator.languages : [navigator.language || "ja"])
  : selectedLanguage;
export const catalog = catalogs[locale];
export const ui = catalog.ui;

export const districtName = (id, fallback) => locale === "ja" ? fallback : (romanizedDistricts[id] ?? fallback);
export const itemName = (id, fallback) => catalog.items[id] ?? fallback;
export const locationName = (id, fallback) => catalog.places[id] ?? fallback;

document.documentElement.lang = locale;
const languagePicker = document.createElement("details");
languagePicker.className = "language-picker";
languagePicker.innerHTML = `
  <summary>
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.5">
      <circle cx="12" cy="12" r="9"/>
      <ellipse cx="12" cy="12" rx="4" ry="9"/>
      <path d="M3 12h18"/>
    </svg>
  </summary>
  <div class="language-picker-panel">
    <label for="display-language"></label>
    <select id="display-language"></select>
  </div>
`;
const languageLabel = ui.language;
languagePicker.querySelector("summary").setAttribute("aria-label", languageLabel);
languagePicker.querySelector("label").textContent = languageLabel;
const languageSelect = languagePicker.querySelector("select");
languageSelect.add(new Option(ui.automatic, "auto"));
for (const [code, { name }] of languageOptions) {
  const option = new Option(name, code);
  option.lang = code;
  languageSelect.add(option);
}
languageSelect.value = selectedLanguage;
languageSelect.addEventListener("change", () => {
  try {
    localStorage.setItem(languageKey, languageSelect.value);
    pageUrl.searchParams.delete("lang");
  } catch {
    pageUrl.searchParams.set("lang", languageSelect.value);
  }
  if (pageUrl.href === window.location.href) window.location.reload();
  else window.location.replace(pageUrl.href);
});
document.querySelector("main > header").prepend(languagePicker);

if (locale !== "ja") {
  const notice = document.createElement("p");
  notice.className = "translation-notice";
  notice.textContent = ui.translationNotice;
  document.querySelector("footer").append(notice);
}

if (locale !== "ja") {
  document.title = ui.title;
  const holidayNotice = document.querySelector(".holiday-notice");
  if (holidayNotice) {
    holidayNotice.lang = locale;
    const noticeDate = new Intl.DateTimeFormat(locale, {
      dateStyle: "medium", calendar: "gregory", timeZone: "UTC",
    });
    for (const span of holidayNotice.querySelectorAll("[data-from]")) {
      const start = new Date(span.dataset.from);
      const end = span.dataset.through;
      span.textContent = end ? noticeDate.formatRange(start, new Date(end)) : noticeDate.format(start);
    }
  }
  for (const element of document.querySelectorAll("[data-text]")) {
    if (Object.hasOwn(ui, element.dataset.text)) element.textContent = ui[element.dataset.text];
  }
  for (const element of document.querySelectorAll("[data-aria]")) {
    element.setAttribute("aria-label", ui[element.dataset.aria]);
  }
  for (const element of document.querySelectorAll("[data-area]")) {
    const area = districtName(element.dataset.area, element.textContent);
    element.textContent = `${area} — ${element.tagName === "H1" ? ui.fullCalendar : ui.calendar}`;
    if (element.tagName === "H1") document.title = `${element.textContent} | ${ui.title}`;
  }
  for (const element of document.querySelectorAll("[data-fiscal-year]")) {
    element.textContent = ui.fiscalYear.replace("{year}", element.dataset.fiscalYear);
  }
  const month = new Intl.DateTimeFormat(locale, { month: "long", year: "numeric", calendar: "gregory", timeZone: "UTC" });
  for (const element of document.querySelectorAll("[data-month]")) {
    const name = month.format(new Date(`${element.dataset.month}-01T00:00:00Z`));
    if (element.tagName === "A") element.setAttribute("aria-label", name);
    else element.textContent = name;
  }
  const day = new Intl.DateTimeFormat(locale, { day: "numeric", weekday: "short", calendar: "gregory", timeZone: "UTC" });
  for (const element of document.querySelectorAll(".annual time[datetime]")) {
    element.textContent = day.format(new Date(`${element.dateTime}T00:00:00Z`));
  }
  for (const button of document.querySelectorAll("button[data-location]")) {
    button.previousElementSibling.textContent = itemName(button.dataset.itemId, button.dataset.item);
    button.textContent = locationName(button.dataset.location, button.textContent);
  }
}
