const CLOUDINARY_REGEX = /^https?:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//;

export function transformCloudinaryUrl(url: string, params?: string): string {
  if (!CLOUDINARY_REGEX.test(url)) return url;
  const insert = params ? `f_auto,q_auto,${params}` : "f_auto,q_auto";
  return url.replace("/image/upload/", `/image/upload/${insert}/`);
}

export function getSrcSet(url: string, widths: number[] = [320, 640, 960, 1280]): string {
  if (!CLOUDINARY_REGEX.test(url)) return "";
  return widths
    .map((w) => `${transformCloudinaryUrl(url, `w_${w}`)} ${w}w`)
    .join(", ");
}
