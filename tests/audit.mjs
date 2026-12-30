import { chromium } from "@playwright/test";
import lighthouse from "lighthouse";
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
const server = spawn(
  process.execPath,
  ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", "3221"],
  { stdio: "inherit" },
);
let browser;
try {
  browser = await chromium.launch({
    channel: "chrome",
    args: ["--remote-debugging-port=9422"],
  });
  await new Promise((r) => setTimeout(r, 3000));
  const { lhr, report } = await lighthouse("http://127.0.0.1:3221/en", {
    port: 9422,
    output: "html",
    onlyCategories: ["performance", "accessibility", "seo"],
  });
  writeFileSync("preview/lighthouse.html", report);
  for (const c of Object.values(lhr.categories))
    console.log(
      c.title,
      c.score,
      c.auditRefs
        .filter(
          (r) =>
            r.weight &&
            lhr.audits[r.id].score !== null &&
            lhr.audits[r.id].score < 1,
        )
        .map((r) => [r.id, lhr.audits[r.id].displayValue]),
    );
} finally {
  await browser?.close();
  server.kill();
}
