export function cn(...classes: Array<string | undefined | false | null>) {
  return classes.filter(Boolean).join(" ");
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function encodeSharePayload(payload: Record<string, unknown>) {
  const json = JSON.stringify(payload);
  if (typeof window === "undefined") {
    return Buffer.from(json).toString("base64url");
  }

  const encoded = window.btoa(unescape(encodeURIComponent(json)));
  return encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

export function decodeSharePayload<T>(token: string): T | null {
  try {
    if (typeof window === "undefined") {
      const decoded = Buffer.from(token, "base64url").toString("utf-8");
      return JSON.parse(decoded) as T;
    }

    const normalized = token.replace(/-/g, "+").replace(/_/g, "/");
    const decoded = decodeURIComponent(
      Array.from(window.atob(normalized))
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join("")
    );
    return JSON.parse(decoded) as T;
  } catch (error) {
    console.error("Failed to decode share payload", error);
    return null;
  }
}

export function truncate(text: string, length = 180) {
  if (text.length <= length) return text;
  return `${text.slice(0, length - 3)}...`;
}
