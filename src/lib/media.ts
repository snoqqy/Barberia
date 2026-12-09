// Lovable serves uploaded media from /__l5e/assets-v1/ on its own domain. Outside Lovable
// (e.g. GitHub Pages) set VITE_MEDIA_ORIGIN to the published Lovable site so media still loads.
const origin = (import.meta.env["VITE_MEDIA_ORIGIN"] ?? "").replace(/\/$/, "");

export const media = (asset: { url: string }) => origin + asset.url;
