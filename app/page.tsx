import { readFileSync } from "node:fs";
import { join } from "node:path";
import { SkillGate } from "@/components/skill-gate";
import { WEBINAR_ICS } from "@/lib/webinar";
import { MobyLink } from "@/components/moby-link";

// The card shows the real top of the file people download, from name: on.
const skillLines = readFileSync(join(process.cwd(), "public/dtc-ad-creative-engine/SKILL.md"), "utf8")
  .split("\n")
  .filter((line) => line.trim() !== "---");
const skillTop = skillLines.slice(0, 18).join("\n");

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

      <div className="top">
      <section className="lead" id="get" aria-labelledby="title">
        <p className="dateline">
          For the <MobyLink>Triple Whale</MobyLink> webinar with Maxx. <time dateTime="2026-12-16T13:00:00-05:00">Wed, Dec 16, 1pm ET.</time>{" "}
          <a className="cal-link" href={WEBINAR_ICS} download="triple-whale-webinar.ics">
            Add to calendar
          </a>
        </p>
        <h1 id="title">My ad creative process. Yours free.</h1>
        <p className="lede">
          This is the skill I run when we make ads, ready for <MobyLink>Moby by Triple Whale</MobyLink>. It’s free for everyone on the webinar with Maxx. Drop your email and X handle and it’s yours.
        </p>
        <SkillGate id="hero" />
        <noscript>
          <p className="fine">Turn on JavaScript to get the skill.</p>
        </noscript>
      </section>

      <figure className="file">
        <div className="file-card">
          <pre aria-label="The first lines of SKILL.md" tabIndex={0}>{skillTop}</pre>
        </div>
        <figcaption>The file you get.</figcaption>
      </figure>
      </div>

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
          <strong>What’s <MobyLink>Moby by Triple Whale</MobyLink>?</strong> <MobyLink>Triple Whale</MobyLink>’s AI agent. You save this as a skill and ask it to make ads.
        </p>
        <p>
          <strong>Is it free?</strong> Yes. The image or video tool you connect may cost money.
        </p>
        <p>
          <strong>How do I install it?</strong> Ask <MobyLink>Moby by Triple Whale</MobyLink> to create a new skill and paste in the file. Then say: make ads for your brand.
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
