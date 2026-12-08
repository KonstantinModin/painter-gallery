/**
 * Site-wide public settings. None of this is secret (it's all visible on the
 * site), so it lives in code instead of .env / apphosting.yaml.
 * The only secrets are ADMIN_PASSWORD and the local Firebase key.
 */

export const ARTIST_NAME = "Anastasia Modina";

/** Contact links shown in the footer. Leave a value empty ("") to hide that link. */
export const CONTACT_EMAIL = "";
export const INSTAGRAM = ""; // username, e.g. "anastasia.paints"
export const WHATSAPP = ""; // country code + digits, e.g. "4915112345678"
export const TELEGRAM = ""; // username, e.g. "anastasia_paints"

/** Firebase Storage bucket, e.g. "my-project.firebasestorage.app". */
export const STORAGE_BUCKET = "painter-gallery.firebasestorage.app";
