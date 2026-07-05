export function webpSrc(src: string): string {
  return src.replace(/\.(jpe?g|png)$/i, ".webp");
}

export function isCloudinaryUrl(url: string): boolean {
  return /^https?:\/\/res\.cloudinary\.com\//.test(url);
}
