import { soundCloudArtworkBackground } from "./soundcloud-artwork";

export interface SoundCloudSeriesData {
  slug: string;
  title: string;
  soundcloudUrl: string;
  thumbnail?: string | null;
  trackCount?: number | null;
  year?: number | null;
  createdAt?: string | null;
}

export interface SoundCloudCatalog {
  updatedAt: string;
  series: SoundCloudSeriesData[];
  featured: {
    title: string;
    permalinkUrl: string;
    artwork?: string | null;
    createdAt?: string | null;
    series: string;
  } | null;
}

const SOUNDCLOUD_CATALOG_URL =
  import.meta.env.PUBLIC_SOUNDCLOUD_API_URL ||
  "https://us-central1-cv-app-67cf4.cloudfunctions.net/soundcloudCatalog";

export async function fetchSoundCloudCatalog(): Promise<SoundCloudCatalog> {
  const response = await fetch(SOUNDCLOUD_CATALOG_URL, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!response.ok) throw new Error(`No se pudo cargar SoundCloud (HTTP ${response.status}).`);
  return response.json() as Promise<SoundCloudCatalog>;
}

export function createSoundCloudSeriesCard(
  serie: SoundCloudSeriesData,
  internalHref?: string | null
): HTMLAnchorElement {
  const card = document.createElement("a");
  card.href = internalHref ?? `/mensajes/series/_catalogo/?${new URLSearchParams({ serie: serie.slug })}`;
  card.dataset.seriesCard = "";
  card.dataset.soundcloudUrl = serie.soundcloudUrl;
  card.dataset.title = serie.title.toLowerCase();
  card.dataset.year = serie.year ? String(serie.year) : "";
  card.className = "group block overflow-hidden rounded-card bg-bg-block transition-transform hover:-translate-y-1";

  const artwork = document.createElement("div");
  artwork.className = "aspect-[16/10] bg-bg-block-secondary bg-cover bg-center";
  if (serie.thumbnail) artwork.style.backgroundImage = soundCloudArtworkBackground(serie.thumbnail);

  const body = document.createElement("div");
  body.className = "p-5";
  const title = document.createElement("h3");
  title.className = "mb-1 text-body-lg font-bold capitalize transition-colors group-hover:text-accent";
  title.textContent = serie.title;
  const metadata = document.createElement("div");
  metadata.className = "flex items-center justify-between";
  const count = document.createElement("p");
  count.className = "text-small text-text-secondary";
  if (serie.trackCount) count.textContent = `${serie.trackCount} mensajes`;
  const year = document.createElement("p");
  year.className = "text-small text-text-secondary";
  if (serie.year) year.textContent = String(serie.year);
  metadata.append(count, year);
  body.append(title, metadata);
  card.append(artwork, body);
  return card;
}

export function renderYearOptions(list: HTMLElement, years: number[]) {
  list.replaceChildren();
  const values = ["", ...years.map(String)];
  values.forEach((value, index) => {
    const option = document.createElement("li");
    option.id = value ? `series-year-option-${value}` : "series-year-option-all";
    option.dataset.value = value;
    option.setAttribute("role", "option");
    option.setAttribute("aria-selected", String(index === 0));
    option.className = "group flex cursor-pointer items-center justify-between gap-4 rounded-lg px-3 py-2.5 text-small text-text-primary aria-selected:text-accent data-active:bg-text-primary/10";
    const label = document.createElement("span");
    label.textContent = value || "Todos los años";
    const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    check.setAttribute("width", "14");
    check.setAttribute("height", "14");
    check.setAttribute("viewBox", "0 0 24 24");
    check.setAttribute("fill", "none");
    check.setAttribute("stroke", "currentColor");
    check.setAttribute("stroke-width", "2.2");
    check.setAttribute("stroke-linecap", "round");
    check.setAttribute("stroke-linejoin", "round");
    check.setAttribute("aria-hidden", "true");
    check.classList.add("opacity-0", "group-aria-selected:opacity-100");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", "M5 12.5l4.5 4.5L19 7.5");
    check.append(path);
    option.append(label, check);
    list.append(option);
  });
}

