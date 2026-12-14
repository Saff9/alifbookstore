export function optimizeCloudinaryUrl(url: string): string {
  if (!url || !url.includes("res.cloudinary.com") || !url.includes("/image/upload/")) {
    return url;
  }
  const [prefix, rest] = url.split("/image/upload/");
  if (!rest || rest.startsWith("f_auto") || rest.startsWith("q_auto")) {
    return url;
  }
  return `${prefix}/image/upload/f_auto,q_auto:good/${rest}`;
}
