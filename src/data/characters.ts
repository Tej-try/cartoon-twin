import CHARACTER_FILES from "./characterFiles.json";

export interface Character {
  id: string;
  name: string;
  japaneseName: string;
  accentPhrase: string;
  avatar: string;
  refs: string[];
  description: string;
  message: string;
  color: string;
}

const getBase = () => (import.meta.env.BASE_URL ?? "/").replace(/\/$/, "");

const getRefs = (id: string, fallbackExt = "jpg") => {
  const base = getBase();
  const files = (CHARACTER_FILES as Record<string, string[]>)[id];
  if (files && files.length > 0) return files.map((f) => `${base}${f}`);
  return Array.from({ length: 6 }, (_, i) => `${base}/assets/characters/${id}/ref-${String(i + 1).padStart(2, "0")}.${fallbackExt}`);
};

export const CHARACTERS: Character[] = [
  {
    id: "shinchan",
    name: "Shinchan",
    japaneseName: "クレヨンしんちゃん",
    accentPhrase: "オラはにんきもの！ 🍑",
    avatar: `${getBase()}/assets/characters/shinchan/ref-01.png`,
    refs: getRefs("shinchan", "png"),
    color: "#F45F9A",
    description: "Cheeky, chaotic, carefree and impossible not to love.",
    message: "Looks like someone has a little mischievous superstar energy!"
  },
  {
    id: "doraemon",
    name: "Doraemon",
    japaneseName: "ドラえもん",
    accentPhrase: "タケコプター＆どこでもドア！ 🚪✨",
    avatar: `${getBase()}/assets/characters/doraemon/ref-01.webp`,
    refs: getRefs("doraemon", "webp"),
    color: "#48CAE4",
    description: "Loyal, round and full of gadgets for every problem in the universe.",
    message: "A warm golden heart with a 4D pocket full of sweet surprises!"
  },
  {
    id: "hattori",
    name: "Ninja Hattori",
    japaneseName: "忍者ハットリくん",
    accentPhrase: "ニンニン！ 🍃💨",
    avatar: `${getBase()}/assets/characters/hattori/ref-01.jpg`,
    refs: getRefs("hattori", "jpg"),
    color: "#5C6BC0",
    description: "Sneaky-fast, polite, devoted and always ready for an adventure.",
    message: "Calm ninja focus, spiral cheek cuteness and a bright smile!"
  },
];
