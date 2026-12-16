import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SkillGate } from "@/components/skill-gate";

// The card shows the real top of the file people download.
const skillTop = readFileSync(join(process.cwd(), "public/dtc-ad-creative-engine/SKILL.md"), "utf8")
  .split("\n")
  .slice(0, 14)
  .join("\n");

const does = [
  "Reads your brand, your offer and your real reviews.",
  "Picks the angles worth making for each stage of awareness.",
  "Makes stills and video around your real packshot, never a fake one.",
  "Checks every claim before anything ships.",
];

export default function Page() {
  return (
    <main className="wrap">
      <header className="masthead">
        <img src="/nik.jpg" width="112" height="112" alt="Nik Sharma" className="byline-photo" />
        <div>
          <a className="byline-name" href="https://nik.co">
            Nik Sharma<span aria-hidden="true">.</span>
          </a>
          <a className="byline-site" href="https://nik.co">
            nik.co
          </a>
        </div>
      </header>

      <section className="lead" id="get" aria-labelledby="title">
        <p className="dateline">
          For the Triple Whale webinar with Maxx. <time dateTime="2026-12-16T13:00:00-05:00">Wed, Dec 16, 1pm ET.</time>
        </p>
        <h1 id="title">My ad creative process. Yours free.</h1>
        <p className="lede">
          This is the skill my Grok Bot runs when we make ads. It’s free for everyone on the webinar with Maxx. Drop your email and X handle and it’s yours.
        </p>
        <SkillGate id="hero" />
        <noscript>
          <p className="fine">Turn on JavaScript to get the skill.</p>
        </noscript>
      </section>

      <figure className="file">
        <pre aria-label="The first lines of SKILL.md" tabIndex={0}>{skillTop}</pre>
        <figcaption>The file you get.</figcaption>
      </figure>

      <section className="block" aria-labelledby="does">
        <h2 id="does">What it does</h2>
        <ul className="does">
          {does.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
        <p className="close-line">It makes the ads. You decide what runs.</p>
      </section>

      <section className="block qa" aria-label="Questions">
        <p>
          <strong>What’s Grok Bot?</strong> The assistant I run my companies with. You save this as a skill and ask it to make ads.
        </p>
        <p>
          <strong>Is it free?</strong> Yes. The image or video tool you connect may cost money.
        </p>
        <p>
          <strong>How do I install it?</strong> Ask Grok Bot to create a new skill and paste the file. Then say: make ads for your brand.
        </p>
      </section>

      <section className="block again" aria-label="Get the skill">
        <SkillGate id="close" compact />
      </section>

      <footer>
        <p>
          <a href="https://nik.co">Limited Supply</a> lives on nik.co.
        </p>
      </footer>
    </main>
  );
}
