import { onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";

const soundCloudClientId = defineSecret("SOUNDCLOUD_CLIENT_ID");
const soundCloudClientSecret = defineSecret("SOUNDCLOUD_CLIENT_SECRET");
const API_BASE = "https://api.soundcloud.com";
const ACCOUNT_URL = "https://soundcloud.com/cristovienecr";
const CACHE_MS = 10 * 60 * 1000;

let cachedToken = null;
let catalogCache = null;
let catalogCachedAt = 0;
let catalogRefresh = null;

async function getAccessToken() {
  if (cachedToken && cachedToken.expiresAt > Date.now() + 60_000) {
    return cachedToken.value;
  }

  const clientId = soundCloudClientId.value();
  const clientSecret = soundCloudClientSecret.value();
  const credentials = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
  const response = await fetch("https://secure.soundcloud.com/oauth/token", {
    method: "POST",
    headers: {
      Accept: "application/json; charset=utf-8",
      Authorization: `Basic ${credentials}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ grant_type: "client_credentials" }),
  });

  if (!response.ok) {
    throw new Error(`SoundCloud OAuth respondió HTTP ${response.status}`);
  }

  const payload = await response.json();
  cachedToken = {
    value: payload.access_token,
    expiresAt: Date.now() + Number(payload.expires_in ?? 3600) * 1000,
  };
  return cachedToken.value;
}

async function soundCloudGet(url, token) {
  const target = new URL(url, API_BASE);
  if (target.origin !== API_BASE) throw new Error("SoundCloud devolvió un enlace de paginación externo.");

  const response = await fetch(target, {
    headers: {
      Accept: "application/json; charset=utf-8",
      Authorization: `OAuth ${token}`,
    },
  });
  if (!response.ok) throw new Error(`SoundCloud API respondió HTTP ${response.status}`);
  return response.json();
}

async function getAllPages(firstUrl, token) {
  const results = [];
  let nextUrl = firstUrl;
  let pageCount = 0;

  while (nextUrl && pageCount < 100) {
    const page = await soundCloudGet(nextUrl, token);
    const collection = Array.isArray(page) ? page : page.collection ?? [];
    results.push(...collection);
    nextUrl = Array.isArray(page) ? null : page.next_href ?? null;
    pageCount++;
  }

  if (nextUrl) throw new Error("SoundCloud superó el límite de páginas por consulta.");
  return results;
}

function slugify(value) {
  return value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-+|-+$)/g, "");
}

async function fetchCatalog() {
  const token = await getAccessToken();
  const resolveUrl = new URL(`${API_BASE}/resolve`);
  resolveUrl.searchParams.set("url", ACCOUNT_URL);
  const user = await soundCloudGet(resolveUrl.toString(), token);
  const userUrn = user.urn ?? (user.id ? `soundcloud:users:${user.id}` : null);
  if (!userUrn) throw new Error("SoundCloud no devolvió el identificador de la cuenta.");

  const encodedUrn = encodeURIComponent(userUrn);
  const setsUrl = new URL(`${API_BASE}/users/${encodedUrn}/playlists`);
  setsUrl.searchParams.set("limit", "200");
  setsUrl.searchParams.set("linked_partitioning", "true");
  setsUrl.searchParams.set("show_tracks", "false");

  const tracksUrl = new URL(`${API_BASE}/users/${encodedUrn}/tracks`);
  tracksUrl.searchParams.set("limit", "1");
  tracksUrl.searchParams.set("sort", "desc");
  tracksUrl.searchParams.set("linked_partitioning", "true");

  const [playlists, trackPage] = await Promise.all([
    getAllPages(setsUrl.toString(), token),
    soundCloudGet(tracksUrl.toString(), token),
  ]);
  const tracks = Array.isArray(trackPage) ? trackPage : trackPage.collection ?? [];

  const seenSlugs = new Set();
  const series = playlists
    .filter((playlist) => playlist.permalink_url && playlist.title)
    .map((playlist) => {
      const createdAt = playlist.created_at ?? null;
      const year = createdAt ? new Date(createdAt).getFullYear() : null;
      const baseSlug = slugify(playlist.title) || String(playlist.id ?? "serie");
      let slug = baseSlug;
      let suffix = 2;
      while (seenSlugs.has(slug)) slug = `${baseSlug}-${suffix++}`;
      seenSlugs.add(slug);

      return {
        slug,
        title: playlist.title,
        soundcloudUrl: playlist.permalink_url,
        thumbnail: playlist.artwork_url ?? playlist.user?.avatar_url ?? null,
        trackCount: playlist.track_count ?? null,
        year,
        createdAt,
        lastModified: playlist.last_modified ?? createdAt,
      };
    })
    .sort((a, b) => Date.parse(b.lastModified ?? "") - Date.parse(a.lastModified ?? ""));

  const newestTrack = tracks
    .filter((track) => track.permalink_url && track.title)
    .sort((a, b) => Date.parse(b.created_at ?? "") - Date.parse(a.created_at ?? ""))[0];

  return {
    updatedAt: new Date().toISOString(),
    series,
    featured: newestTrack
      ? {
          title: newestTrack.title,
          permalinkUrl: newestTrack.permalink_url,
          artwork: newestTrack.artwork_url ?? null,
          createdAt: newestTrack.created_at ?? null,
          series: series[0]?.title ?? user.username ?? "Cristo Viene",
        }
      : null,
  };
}

export const soundcloudCatalog = onRequest(
  {
    region: "us-central1",
    invoker: "public",
    cors: true,
    secrets: [soundCloudClientId, soundCloudClientSecret],
    timeoutSeconds: 120,
  },
  async (request, response) => {
    if (request.method !== "GET") {
      response.set("Allow", "GET").status(405).json({ error: "Método no permitido." });
      return;
    }

    try {
      if (!catalogCache || Date.now() - catalogCachedAt > CACHE_MS) {
        catalogRefresh ??= fetchCatalog()
          .then((catalog) => {
            catalogCache = catalog;
            catalogCachedAt = Date.now();
          })
          .finally(() => {
            catalogRefresh = null;
          });
        await catalogRefresh;
      }
      response.set("Cache-Control", "public, max-age=300, s-maxage=600");
      response.status(200).json(catalogCache);
    } catch (error) {
      console.error("No se pudo actualizar el catálogo de SoundCloud:", error);
      response.set("Cache-Control", "no-store");
      response.status(502).json({ error: "No se pudo cargar el contenido de SoundCloud." });
    }
  }
);
