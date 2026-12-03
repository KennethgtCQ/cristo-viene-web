/** Pide una portada de 500 px para las miniaturas del CDN de SoundCloud. */
export function soundCloudArtworkUrl(source: string): string {
  const url = URL.parse(source);
  if (url?.protocol !== "https:" || !url.hostname.endsWith(".sndcdn.com")) return source;

  const variant = /-(?:large|small|tiny|mini|badge|crop|t(\d+)x(\d+))(?=\.[a-z]+$)/i;
  const match = url.pathname.match(variant);
  if (!match || (Number(match[1]) >= 500 && Number(match[2]) >= 500)) return source;
  url.pathname = url.pathname.replace(variant, "-t500x500");
  return url.href;
}

export function soundCloudArtworkBackground(source: string): string {
  return `url(${JSON.stringify(soundCloudArtworkUrl(source))})`;
}
