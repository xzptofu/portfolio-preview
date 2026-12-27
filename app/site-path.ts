// The site lives at the root of xzptofu.github.io. A copy built for another address sets this.
export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function sitePath(path: string): string {
  return `${basePath}${path}`;
}
