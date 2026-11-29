/**
 * Character Names Map
 * You can easily fill in or update the character names for each ref-<no> image below.
 * When the result is published, the app displays: "Your face matches with <Character Name> from <Cartoon>!"
 */

export const SHINCHAN_CHARACTER_NAMES: Record<string, string> = {
  "ref-01": "Shinchan",
  "ref-02": "Bo-chan", // e.g. "Misae" / "Hiroshi" / "Kazama" etc.
  "ref-03": "Masao",
  "ref-04": "Kazama",
  "ref-05": "Misae",
  "ref-06": "Ai-Chan",
  "ref-07": "Nene",
  "ref-08": "Nanako",
  "ref-09": "Hiroshi",
  "ref-10": "Himawari",
};

export const DORAEMON_CHARACTER_NAMES: Record<string, string> = {
  "ref-01": "Doraemon",
  "ref-02": "Nobita", // e.g. "Nobita" / "Shizuka" / "Gian" / "Suneo" etc.
  "ref-03": "Shizuka",
  "ref-04": "Gian",
  "ref-05": "Suneo",
  "ref-06": "Tamako",//Nobita's mom 
  "ref-07": "Nobisuke",
  "ref-08": "Suneo's Mom",
  "ref-09": "Dorami",
  "ref-10": "Giyan's Mom",
  "ref-11": "Jeko",
};

export const HATTORI_CHARACTER_NAMES: Record<string, string> = {
  "ref-01": "Ninja Hattori",
  "ref-02": "Yumiko", // e.g. "Shinzo" / "Shishimaru" / "Kemumaki" etc.
  "ref-03": "Sonam",
  "ref-05": "Shinzo",
};

export const ALL_CHARACTER_NAMES: Record<string, Record<string, string>> = {
  shinchan: SHINCHAN_CHARACTER_NAMES,
  doraemon: DORAEMON_CHARACTER_NAMES,
  hattori: HATTORI_CHARACTER_NAMES,
};

/**
 * Returns the character's name based on their ref image path and cartoon ID.
 * Falls back to default cartoon name or formatted ref identifier if unassigned.
 */
export function getCharacterName(imagePath?: string, cartoonId?: string): string {
  if (!imagePath && !cartoonId) return "Cartoon Character";

  // Infer cartoonId from imagePath if not provided (e.g. /assets/characters/doraemon/ref-04.webp)
  let cid = cartoonId;
  if (!cid && imagePath) {
    if (imagePath.includes("shinchan")) cid = "shinchan";
    else if (imagePath.includes("doraemon")) cid = "doraemon";
    else if (imagePath.includes("hattori")) cid = "hattori";
  }

  // Extract ref key (e.g. "ref-04")
  const match = imagePath ? imagePath.match(/ref-\d+/i) : null;
  const refKey = match ? match[0].toLowerCase() : null;

  if (cid && refKey && ALL_CHARACTER_NAMES[cid]?.[refKey]) {
    const customName = ALL_CHARACTER_NAMES[cid][refKey].trim();
    if (customName) return customName;
  }

  // Sensible default fallback
  if (cid === "shinchan") return refKey ? `Shinchan (${refKey})` : "Shinchan";
  if (cid === "doraemon") return refKey ? `Doraemon (${refKey})` : "Doraemon";
  if (cid === "hattori") return refKey ? `Ninja Hattori (${refKey})` : "Ninja Hattori";

  return "Cartoon Twin";
}
