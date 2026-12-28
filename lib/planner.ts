import { z } from "zod";
const field = z.string().trim().min(1).max(90);
export const profile = z.object({
  brand: field,
  topic: field,
  audience: field,
  goal: field,
  lang: z.enum(["sq", "en"]),
});
export type Profile = z.infer<typeof profile>;
const text = z.string().trim().min(1).max(1200);
export const week = z.object({
  strategy: text,
  days: z
    .array(
      z.object({
        format: z.enum(["Reel", "TikTok", "Story", "Carousel"]),
        hook: text,
        shot: text,
        caption: text,
      }),
    )
    .length(7),
});
export type Week = z.infer<typeof week>;
export function plan(p: Profile): Week {
  const { brand: b, topic: t, audience: a, goal: g } = profile.parse(p);
  const sq = p.lang === "sq";
  const prompts = sq
    ? [
        [
          "Reel",
          "Si fillon dita te " + b + "?",
          "Filmo ambientin bosh, përgatitjen dhe rezultatin e parë.",
          "Një mëngjes me ne. Çfarë do të doje të shihje nga afër?",
        ],
        [
          "Story",
          "Çfarë të intereson më shumë për " + t + "?",
          "Hap një sondazh me dy alternativa dhe ruaj përgjigjet.",
          "Pak teori apo një demonstrim? Voto këtu.",
        ],
        [
          "TikTok",
          "Pyetja që zgjodhët dje",
          "Lexo pyetjen në ekran dhe përgjigju me një shembull konkret.",
          "Përgjigjja e shkurtër nga " + b + ". Na lër pyetjen tjetër.",
        ],
        [
          "Carousel",
          "3 këshilla për " + a,
          "Një këshillë për faqe. Në fund shto një listë të shkurtër kontrolli.",
          "Ruaje këtë udhëzues për " + t + ". Cilin hap do të provosh?",
        ],
        [
          "Reel",
          "Çfarë ndryshon kur provon një mënyrë tjetër?",
          "Filmo dy variante në të njëjtën dritë. Shpjego një dallim.",
          "Dy mënyra për të njëjtin rezultat. Ti cilën preferon?",
        ],
        [
          "TikTok",
          "Prapaskenat e " + b,
          "Trego një provë që nuk funksionoi dhe si e korrigjove.",
          "Edhe neve na duhet ta provojmë dy herë. Si të ka ndodhur ty?",
        ],
        [
          "Story",
          "Çfarë të sjellim javën tjetër?",
          "Përmblidh dy momentet më të mira dhe hap kutinë e pyetjeve.",
          "Zgjidh temën e radhës për " + b + ".",
        ],
      ]
    : [
        [
          "Reel",
          "How does a day at " + b + " start?",
          "Film the empty space, the setup and the first result.",
          "A morning with us. What should we show up close?",
        ],
        [
          "Story",
          "What would you like to learn about " + t + "?",
          "Run a two-option poll and save the responses.",
          "Quick theory or a live demo? Vote here.",
        ],
        [
          "TikTok",
          "The question you picked yesterday",
          "Put the question on screen. Answer with a concrete example.",
          "A short answer from " + b + ". Drop the next question below.",
        ],
        [
          "Carousel",
          "3 tips for " + a,
          "Show one tip per slide. Finish with a checklist.",
          "Save this guide to " + t + ". Which step will you try?",
        ],
        [
          "Reel",
          "What changes when you try another approach?",
          "Film two versions under identical lighting. Explain one difference.",
          "Two ways to get there. Which would you pick?",
        ],
        [
          "TikTok",
          "Behind the scenes at " + b,
          "Show a failed attempt and how you fixed it.",
          "Sometimes it takes two tries. What happened on your first try?",
        ],
        [
          "Story",
          "What should we cover next week?",
          "Recap two moments and open a question box.",
          "Pick the next topic for " + b + ".",
        ],
      ];
  return week.parse({
    strategy: sq
      ? "Synimi për " +
        b +
        " është " +
        g +
        ". Përdor sondazhin për të zgjedhur videon e radhës për " +
        a +
        ". Të dielën krahaso përgjigjet me javën e kaluar."
      : "Aim for " +
        g +
        " at " +
        b +
        ". Let the poll guide your next video for " +
        a +
        ". Compare replies with last week on Sunday.",
    days: prompts.map(([format, hook, shot, caption]) => ({
      format,
      hook,
      shot,
      caption,
    })),
  });
}
