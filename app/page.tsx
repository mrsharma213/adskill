import { SkillGate } from "@/components/skill-gate";
import { WEBINAR_GOOGLE, WEBINAR_ICS } from "@/lib/webinar";

const rows = [
  ["Intake", "The brand, the offer, the audience, the claims you can say, and the real assets."],
  ["Angles", "One cell for every awareness stage, then the 4 to 6 you will make."],
  ["Make", "Stills and video locked to the real packshot, or the pack stays out of the frame."],
  ["Check", "Anti-slop and a claims pass before anything is called done, then a loop from numbers you actually pulled."],
];

const produced = [
  "A thesis and a stage by angle grid",
  "Hooks and short scripts",
  "Stills and video on the real packshot",
  "An anti-slop line and a claims score",
  "Named files and launch notes",
];

export default function Page() {
  return (
    <main className="wrap">
      <a className="wordmark" href="https://nik.co" aria-label="Nik Sharma">
        <span className="wordmark-lockup">
          <span>Nik</span>
          <span>
            Sharma<span className="dot">.</span>
          </span>
        </span>
      </a>

      <section className="hero" id="get">
        <div>
          <p className="eyebrow">Free with the Triple Whale x Maxx webinar, Wed Dec 16, 1 to 2pm ET</p>
          <h1>Turn one product into a week of ad creative</h1>
          <h2 className="subhead">DTC ad creative engine</h2>
          <p className="dek">
            The process I use to make paid social ads with my Grok Bot. You get the skill. You decide what runs.
          </p>
          <SkillGate id="hero" />
          <noscript>
            <p className="noscript">Turn on JavaScript to get the skill.</p>
          </noscript>
        </div>
        <div className="produce">
          <p>What it hands back</p>
          <ol>
            {produced.map((line, index) => (
              <li key={line}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {line}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="get-heading">
        <h2 id="get-heading">What you get</h2>
        <ol className="rows">
          {rows.map(([label, line]) => (
            <li key={label}>
              <strong>{label}</strong>
              <span>{line}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <h2 id="how-heading">How it works</h2>
        <ol className="steps">
          <li>
            <span>1</span>
            <span>Join the webinar. Wednesday, December 16, 1 to 2pm ET, with Maxx at Triple Whale.</span>
          </li>
          <li>
            <span>2</span>
            <span>Get the skill. Email and your X handle. The file shows up on this page.</span>
          </li>
          <li>
            <span>3</span>
            <span>Install it in Grok Bot and give it your product. Save the file as a new skill, then ask it to make ads for your brand.</span>
          </li>
        </ol>
      </section>

      <section className="section" aria-labelledby="who-heading">
        <h2 id="who-heading">Who it is for</h2>
        <div className="split">
          <div>
            <h3>For</h3>
            <p>
              People who already sell a consumer product and run paid social. Bring the packshot, the claims you can say, and reviews you actually have.
            </p>
          </div>
          <div>
            <h3>Not for</h3>
            <p>
              Anyone who wants invented proof, or a bot that publishes and spends. I prepare the ads. You launch them.
            </p>
          </div>
        </div>
      </section>

      <section className="section webinar" aria-labelledby="webinar-heading">
        <h2 id="webinar-heading">The webinar</h2>
        <p className="when">
          <time dateTime="2026-12-16T13:00:00-05:00">Wednesday, December 16, 2026</time>
        </p>
        <p>1 to 2pm ET, with Maxx at Triple Whale.</p>
        <p className="cal">
          <a href={WEBINAR_GOOGLE} target="_blank" rel="noopener noreferrer">
            Add to Google Calendar
          </a>
          <a href={WEBINAR_ICS} download="triple-whale-webinar.ics">
            Add to your calendar
          </a>
        </p>
      </section>

      <section className="section" aria-labelledby="faq-heading">
        <h2 id="faq-heading">Questions</h2>
        <dl className="faq">
          <dt>What is Grok Bot?</dt>
          <dd>
            The assistant I use for this. You save the skill on your bot, then ask it to run the process. It works with whatever image and video tool you connect. I use Higgsfield because it takes a reference image.
          </dd>
          <dt>Is it free?</dt>
          <dd>
            The skill is free. You also get my Sunday newsletter. The generator you connect can have its own cost. I never buy credits, plans, or upgrades for you.
          </dd>
          <dt>What do I need?</dt>
          <dd>
            A real product, packshots, and the claims you are allowed to say. Reviews help. An image and video tool that accepts a reference image. Connecting your ad account and Triple Whale is optional, and only for the loop that reads numbers you actually pulled.
          </dd>
          <dt>How do I install it?</dt>
          <dd>
            Open Grok Bot and ask it to create a new skill, then paste the file. Or save SKILL.md as a skill named DTC ad creative engine. Then say: make ads for your brand using DTC ad creative engine.
          </dd>
        </dl>
      </section>

      <section className="section" aria-labelledby="again-heading">
        <h2 id="again-heading">Get the skill</h2>
        <p className="dek">Same two fields. The download, the copy, and the calendar link show up after.</p>
        <SkillGate id="close" />
      </section>

      <footer>
        <p>
          <a href="https://nik.co">Nik Sharma</a>
        </p>
        <p>
          <a href="https://nik.co">Limited Supply</a> and the Sunday letter live on nik.co.
        </p>
      </footer>
    </main>
  );
}
