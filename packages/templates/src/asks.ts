import type { Template } from "@madeforyou/schema";

/** Questions in everyday words, per occasion: who it is for, what to write, which photos. */
const ASKS: Record<string, [string, string, string]> = {
  "mothers-day": ["What do you call her at home?", "What did she do for you that you never thanked her for?", "Add photos of you two, old blurry ones too"],
  "fathers-day": ["Papa, Baba, Dad? What do you call him?", "What did he quietly give up so you didn't have to?", "Add photos with him, even the serious-face ones"],
  birthday: ["Whose birthday is it?", "Which moment from this year with them would you replay?", "Add the photos they'd never post themselves"],
  "belated-birthday": ["Whose birthday did you miss?", "Own up: why are you late, and what do they mean to you anyway?", "Add photos to soften them up"],
  "birthday-party": ["Who are we celebrating?", "What should guests know before they come?", "Add a few photos of the birthday person"],
  "pet-birthday": ["What's your furry one's name?", "What's the most ridiculous thing they've done this year?", "Add their best and worst angles"],
  anniversary: ["What do you call your person?", "When did you know this one was for keeps?", "Add your photos, first one to latest"],
  "girlfriends-day": ["What's your name for her?", "What small thing does she do that you love most?", "Add your favourite photos of her"],
  valentines: ["Who's your valentine?", "Say the thing you keep almost saying", "Add the photos that still make you smile"],
  "karwa-chauth": ["Who are you fasting with or for?", "What has today's wait made you think about?", "Add photos of you both"],
  engagement: ["Who's getting engaged?", "How did it go from friends to forever?", "Add photos from the journey"],
  wedding: ["Who's getting married?", "What advice or blessing do you want them to keep?", "Add photos of the couple"],
  "soft-launch": ["What's the mystery person's nickname?", "Drop one hint about how you met", "Add hands, shadows, half-faces"],
  "green-flags": ["Who's the walking green flag?", "Which thing they did made you think: oh, they're good?", "Add proof"],
  "friendship-day": ["What do you call your best friend?", "Which inside joke explains your whole friendship?", "Add the chaos: trips, canteen, bad selfies"],
  "raksha-bandhan": ["What do you call your sibling?", "What did you fight about that's funny now?", "Add childhood photos, the embarrassing ones"],
  "bhai-dooj": ["What do you call your sibling?", "When did they have your back?", "Add then and now photos"],
  "teachers-day": ["How do you address your teacher?", "Which line of theirs still plays in your head?", "Add class or batch photos"],
  farewell: ["Who's leaving?", "What will feel empty without them?", "Add photos from your time together"],
  "work-anniversary": ["Whose work anniversary is it?", "What would your team struggle with without them?", "Add team photos"],
  graduation: ["Who just graduated?", "What did you watch them survive to get here?", "Add late-night and result-day photos"],
  "good-luck": ["Who needs the luck?", "Why do you already believe they'll make it?", "Add a photo that pumps them up"],
  congratulations: ["Who did the big thing?", "What did it take that others didn't see?", "Add photos of the win"],
  "thank-you": ["Who are you thanking?", "What exactly did they do, and when?", "Add photos that remind you of it"],
  sorry: ["Who do you owe an apology?", "What did you do wrong? Say it without a 'but'", "Add a happy memory you want back"],
  "get-well": ["Who's unwell?", "What will you two do once they're better?", "Add photos to cheer them up"],
  "miss-you": ["Who are you missing?", "What reminds you of them on a normal day?", "Add photos from when you were together"],
  "just-because": ["Who's this random love for?", "Why today? What made you think of them?", "Add any photos you like"],
  "new-baby": ["What's the baby's name?", "What do you wish for this tiny human?", "Add the first photos"],
  "baby-shower": ["Who's the mum or parents to be?", "What should they hear before the baby arrives?", "Add photos of the parents to be"],
  housewarming: ["Whose new home is it?", "What do you hope happens inside these walls?", "Add photos of the home or the move"],
  "get-together": ["What do you call your gang?", "What's the plan, and why can't anyone skip?", "Add photos from last time"],
  "year-wrapped": ["Whose year are you wrapping?", "What was their main character moment?", "Add one photo per big month"],
  "photo-dump": ["Who's in the dump?", "Caption the whole era in a few lines", "Dump them. No filtering"],
  "time-capsule": ["Who opens this later?", "What do you want them to remember about right now?", "Add photos of today"],
  roast: ["Who's getting roasted?", "What's their most repeated crime?", "Add the evidence"],
  "this-is-your-sign": ["Who needs this sign?", "What should they stop overthinking?", "Add a photo of their glow-up"],
  "vision-board": ["Whose dreams are these?", "Where do you see yourself a year from now?", "Add pictures of what you want"],
  "new-year": ["Who's starting the year with you?", "What do you want to repeat next year, and what never again?", "Add this year's highlights"],
};
/** Festivals share a shape; only the name changes. */
const FESTIVALS: Record<string, string> = { diwali: "Diwali", holi: "Holi", eid: "Eid", christmas: "Christmas", navratri: "Navratri", dussehra: "Dussehra", "durga-puja": "Pujo", "ganesh-chaturthi": "Ganeshotsav", janmashtami: "Janmashtami", "makar-sankranti": "Sankranti", lohri: "Lohri", pongal: "Pongal", onam: "Onam", baisakhi: "Baisakhi", "gudi-padwa-ugadi": "Gudi Padwa or Ugadi", "independence-day": "Independence Day", "republic-day": "Republic Day", mahashivratri: "Mahashivratri", gurpurab: "Gurpurab" };

export function personalise(t: Template): Template {
  const key = t.meta.occasions[0]!;
  const fest = FESTIVALS[key];
  const set = ASKS[key] ?? (fest ? [`Who are you wishing a happy ${fest}?`, `What's your favourite ${fest} memory with them?`, `Add your ${fest} photos`] : null);
  if (!set) return t;
  const [who, write, photos] = set;
  const by: Record<string, Record<string, string>> = {
    hero: { recipient: who, cover: `Pick the cover photo for “${t.meta.title}”` },
    letter: { body: write }, text: { body: write },
    gallery: { items: photos },
    song: { audio: "Which song feels like them?" },
  };
  return { ...t, content: { ...t.content, blocks: t.content.blocks.map((b) => (by[b.type] ? { ...b, asks: by[b.type] } : b)) } };
}
