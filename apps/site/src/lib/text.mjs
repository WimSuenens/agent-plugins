// Small text helpers of the reference pages: heading ids and the links drawn from manifest fields.
export const slugify = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// A manifest address becomes a link only when it is an http(s) address; anything else is shown as plain text.
export const isHttpUrl = (u) => /^https?:\/\/\S+$/i.test(u);
export const urlText = (u) => u.replace(/^https?:\/\//i, "");
