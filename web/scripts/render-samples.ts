// Local visual check: renders every text-card style + photo overlay chrome.
import { writeFileSync, mkdirSync } from "fs";
import sharp from "sharp";
import { composeSlide } from "../src/lib/image/compositor";
import type { SlideData, OverlayTemplate } from "../src/types";

const out = process.argv[2];
mkdirSync(out, { recursive: true });
const slides: SlideData[] = [
  { slide_number: 1, kicker: "", headline: "7 AI Workflows That Save 10 Hours a Week 🚀", body: "Steal these before your competitors do.", image_prompt: "", text_position: "center", text_size: "large" },
  { slide_number: 2, kicker: "Step 2", headline: "PDF → summary in 30 seconds", body: "Drop a 40-page report into Claude and ask for the five decisions it implies, with page numbers.", image_prompt: "", text_position: "bottom", text_size: "medium" },
  { slide_number: 3, kicker: "Съвет", headline: "Как да пишете по-добре", body: "Кратки изречения. Един аргумент на абзац.", image_prompt: "", text_position: "bottom", text_size: "medium" },
  { slide_number: 4, kicker: "", headline: "毎日5分で英語を学ぶ方法", body: "朝のコーヒーと一緒に一つの表現を覚えましょう。", image_prompt: "", text_position: "bottom", text_size: "medium" },
];
const tpls: OverlayTemplate[] = ["tweet", "notebook", "numbers", "magazine", "classic"];
(async () => {
  const photo = await sharp({ create: { width: 1080, height: 1350, channels: 3, background: { r: 60, g: 90, b: 140 } } }).jpeg().toBuffer();
  for (const t of tpls) {
    for (const [i, s] of slides.entries()) {
      for (const fmt of i === 1 ? [[1080, 1350], [1080, 608]] : [[1080, 1350]]) {
        const buf = await composeSlide(photo, s, {
          width: fmt[0], height: fmt[1], template: t, accentColor: "#8176fc",
          handle: "@prompt2post", displayName: "Prompt2Post", textAmount: "detailed",
          slideIndex: i, slideTotal: 5,
        });
        writeFileSync(`${out}/${t}_${i + 1}_${fmt[1]}.jpg`, buf);
      }
    }
  }
  console.log("done");
})();
