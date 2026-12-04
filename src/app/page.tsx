import type { CSSProperties } from "react";
import CitationChart from "@/components/CitationChart";
import CountUp from "@/components/CountUp";
import CitationNetwork from "@/components/viz/CitationNetwork";
import Coauthors from "@/components/viz/Coauthors";
import ForwardPass from "@/components/viz/ForwardPass";
import LossCurve from "@/components/viz/LossCurve";
import SignalTrace from "@/components/viz/SignalTrace";
import StrandVisual from "@/components/viz/StrandVisual";
import EmbeddingBackdrop from "@/components/EmbeddingBackdrop";
import VitBackdrop from "@/components/VitBackdrop";
import VitInline from "@/components/VitInline";
import Publications, { SelectedPublications } from "@/components/Publications";
import Interactions from "@/components/Interactions";
import Reveal from "@/components/Reveal";
import ThemeToggle from "@/components/ThemeToggle";
import {
  editorialRoles,
  grants,
  modules,
  profile,
  publications,
  repos,
  scholarStats,
  supervision,
  themes,
} from "@/data/profile";
import styles from "./page.module.css";

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

// Stagger step for entrance and reveal animations, read by the CSS as --i.
const step = (i: number) => ({ "--i": i }) as CSSProperties;

// Theme tags read like detector output, "pig · drinking  0.94": split off the
// score so it can count up when the card's box locks on.
function splitTag(tag: string) {
  const m = tag.match(/^(.*\S)\s+0\.(\d+)$/);
  return m ? { label: m[1], score: Number(m[2]) } : { label: tag, score: null };
}

const nav = [
  { href: "#research", label: "Research" },
  { href: "#funding", label: "Funding" },
  { href: "#teaching", label: "Teaching" },
  { href: "#publications", label: "Publications" },
  { href: "#editorial", label: "Editorial" },
  { href: "#contact", label: "Contact" },
];

export default function Home() {
  const totalFunding = grants.reduce((s, g) => s + g.amount, 0);
  const ongoing = grants.filter((g) => g.status === "Ongoing");
  const ongoingTotal = ongoing.reduce((s, g) => s + g.amount, 0);
  const largestGrant = Math.max(...grants.map((g) => g.amount));
  // funding split by kind of award, in table order (KTP, Grant, Consultancy)
  const kinds = [...new Set(grants.map((g) => g.kind))].map((kind) => ({
    kind,
    total: grants.filter((g) => g.kind === kind).reduce((s, g) => s + g.amount, 0),
  }));
  const topCitations = [...publications]
    .sort((a, b) => b.citations - a.citations)
    .slice(0, 5)
    .map((p) => p.citations);

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>

      <header className={styles.top}>
        <a href="#" className={styles.mark}>
          ali.alameer
        </a>
        <nav aria-label="Sections">
          <ul className={styles.nav}>
            {nav.map((n) => (
              <li key={n.href}>
                <a href={n.href}>{n.label}</a>
              </li>
            ))}
          </ul>
        </nav>
        <ThemeToggle />
      </header>

      <main id="main">
        {/* Hero ------------------------------------------------------- */}
        <section className={styles.hero} aria-labelledby="hero-name">
          {/* a vision transformer reading a pig pen, upper right */}
          <VitBackdrop />
          <p className={`${styles.eyebrow} ${styles.enter}`} style={step(0)}>
            {profile.role} · {profile.university}
          </p>
          <h1 id="hero-name" className={`${styles.name} ${styles.enter}`} style={step(1)}>
            <span className={styles.honorific}>{profile.honorific}</span> Ali{" "}
            <span className={styles.surname}>Alameer</span>
          </h1>

          <div className={styles.heroGrid}>
            <div className={styles.heroText}>
              <p className={`${styles.lede} ${styles.enter}`} style={step(2)}>{profile.summary}</p>
              <p className={`${styles.credentials} ${styles.enter}`} style={step(3)}>
                {profile.school}, {profile.university}. {profile.senate}. Editorial Board Member,{" "}
                {editorialRoles.current.map((r, i) => (
                  <span key={r.journal}>
                    {i > 0 ? " and " : null}
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.journal}
                    </a>
                  </span>
                ))}{" "}
                (MDPI). {profile.phd}. {profile.fellowship}.
              </p>
              <div className={`${styles.actions} ${styles.enter}`} style={step(4)}>
                <a className={styles.primary} href={`mailto:${profile.email}`}>
                  Email me
                </a>
                <a className={styles.secondary} href={profile.links.scholar} target="_blank" rel="noreferrer">
                  Google Scholar
                </a>
                <a className={styles.secondary} href={profile.links.github} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </div>
            </div>

            {/* phones and narrow tablets: the hero figure sits here, below the intro */}
            <div className={`${styles.vitInline} ${styles.enter}`} style={step(5)}>
              <VitInline className={styles.vitCanvas} />
            </div>

            <aside className={`${styles.metrics} ${styles.enter}`} style={step(3)} aria-label="Citation metrics">
              <dl className={styles.stats}>
                <div>
                  <dt>Citations</dt>
                  <dd>
                    <CountUp value={scholarStats.citations.all} delay={500} />
                  </dd>
                </div>
                <div>
                  <dt>h-index</dt>
                  <dd>
                    <CountUp value={scholarStats.hIndex.all} delay={600} />
                  </dd>
                </div>
                <div>
                  <dt>i10-index</dt>
                  <dd>
                    <CountUp value={scholarStats.i10.all} delay={700} />
                  </dd>
                </div>
              </dl>
              <CitationChart />
            </aside>
          </div>
        </section>

        {/* Selected publications ---------------------------------- */}
        <section id="selected" className={styles.section} aria-labelledby="selected-h" data-spot>
          <span className={styles.spot} aria-hidden="true" />
          <SignalTrace seed={3} />
          <CitationNetwork weights={topCitations} />
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Selected publications</p>
            <h2 id="selected-h">Five most cited papers</h2>
            <p className={styles.intro}>
              Ranked by Google Scholar citations ({scholarStats.asOf}). The full list is in{" "}
              <a href="#publications">Publications</a> below.
            </p>
          </div>
          <div data-reveal>
            <SelectedPublications />
          </div>
        </section>

        {/* Research --------------------------------------------------- */}
        <section id="research" className={`${styles.section} ${styles.tinted}`} aria-labelledby="research-h">
          {/* no attention spotlight here: the strand figures are motion enough */}
          <SignalTrace seed={8} />
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Research</p>
            <h2 id="research-h">AI that has to work outside the lab</h2>
            <p className={styles.intro}>
              My group works on systems for messy, real environments: cameras over livestock pens,
              recorded court hearings, damp walls photographed by surveyors. Four strands run through
              the work.
            </p>
          </div>
          <div className={styles.themes}>
            {themes.map((t, i) => {
              const tag = splitTag(t.tag);
              return (
                <article key={t.id} className={styles.theme} data-reveal style={step(i % 2)}>
                  <StrandVisual kind={t.id} />
                  {/* decorative detector box and label, hidden from screen readers */}
                  <span className={styles.detBox} aria-hidden="true">
                    <span className={styles.detLabel}>
                      {tag.label}
                      {tag.score !== null && (
                        <span
                          className={styles.score}
                          style={{ "--score": tag.score } as CSSProperties}
                        />
                      )}
                    </span>
                  </span>
                  <h3>{t.title}</h3>
                  <p>{t.body}</p>
                  <p className={styles.themeMeta}>
                    {publications.filter((p) => p.theme === t.id).length} papers
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* Funding ---------------------------------------------------- */}
        <section id="funding" className={styles.section} aria-labelledby="funding-h" data-spot>
          <span className={styles.spot} aria-hidden="true" />
          <SignalTrace seed={13} />
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Funding</p>
            <h2 id="funding-h">Grants, KTPs and consultancy</h2>
            <p className={styles.intro}>
              <CountUp value={totalFunding} prefix="£" /> across {grants.length} awards, including {ongoing.length}{" "}
              projects in progress worth {gbp.format(ongoingTotal)}. One of those is an ongoing KTP, an Innovate UK
              Knowledge Transfer Partnership that places a KTP Associate inside the partner
              company. The table also lists two previous KTPs.
            </p>
          </div>
          {/* rows and bar segments highlight each other (components/Interactions) */}
          <div className={styles.tableWrap} data-scan data-link-scope>
            {/* each award as a share of the total; the table below carries the figures */}
            <div className={styles.fundingBar} aria-hidden="true">
              {grants.map((g, i) => (
                <span
                  key={g.title}
                  data-link={`g${i}`}
                  data-link-trigger
                  data-status={g.status}
                  title={`${g.title}: ${gbp.format(g.amount)}`}
                  style={{ ...step(i), flexGrow: g.amount }}
                />
              ))}
            </div>
            {/* the same total split by kind of award, coloured like the Type tags */}
            <div className={styles.kindBar} aria-hidden="true">
              {kinds.map((k) => (
                <span key={k.kind} data-kind={k.kind} style={{ flexGrow: k.total }} />
              ))}
            </div>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th scope="col">Project</th>
                  <th scope="col">Funder / partner</th>
                  <th scope="col">Type</th>
                  <th scope="col">Status</th>
                  <th scope="col" className={styles.num}>
                    Value
                  </th>
                </tr>
              </thead>
              <tbody>
                {grants.map((g, i) => (
                  <tr key={g.title} style={step(i)} data-link={`g${i}`} data-link-trigger>
                    <th scope="row">{g.title}</th>
                    <td data-label="Funder / partner">
                      {g.funder}
                      {g.partner ? <span className={styles.partner}> · {g.partner}</span> : null}
                    </td>
                    <td className={styles.kind} data-label="Type">
                      <span data-kind={g.kind}>{g.kind}</span>
                    </td>
                    <td data-label="Status">
                      <span className={styles.status} data-status={g.status}>
                        {g.status}
                      </span>
                    </td>
                    <td className={styles.num} data-label="Value">
                      {gbp.format(g.amount)}
                      {g.amountNote ? <span className={styles.amountNote}>{g.amountNote}</span> : null}
                      <span
                        className={styles.valueBar}
                        aria-hidden="true"
                        style={{ "--share": g.amount / largestGrant } as CSSProperties}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Teaching & supervision ------------------------------------- */}
        <section
          id="teaching"
          className={`${styles.section} ${styles.tinted}`}
          aria-labelledby="teaching-h"
          data-spot
        >
          <span className={styles.spot} aria-hidden="true" />
          <SignalTrace seed={21} />
          <ForwardPass />
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Teaching</p>
            <h2 id="teaching-h">Modules I designed and lead</h2>
            <p className={styles.intro}>
              I designed both of these modules from scratch for the MSc AI programme at the
              University of Salford. Every lab is published as an open notebook repository so
              students, and anyone else, can work through it.
            </p>
          </div>

          <div className={styles.modules}>
            {modules.map((m, i) => (
              <a
                data-reveal
                data-reg
                style={step(i)}
                key={m.repo}
                className={styles.module}
                href={`${profile.links.github}/${m.repo}`}
                target="_blank"
                rel="noreferrer"
              >
                <span className={styles.moduleProg}>{m.programme}</span>
                <span className={styles.moduleName}>{m.name}</span>
                <span className={styles.moduleBlurb}>{m.blurb}</span>
                <span className={styles.moduleRepo}>
                  github.com/Ali-Alameer/{m.repo} · ★ {m.stars}
                </span>
              </a>
            ))}
          </div>

          <ul className={styles.repos} data-stagger>
            {repos.map((r) => (
              <li key={r.name} data-reg>
                <a href={`${profile.links.github}/${r.name}`} target="_blank" rel="noreferrer">
                  {r.name}
                </a>
                <span>{r.blurb}</span>
              </li>
            ))}
          </ul>

          <p className={styles.peopleNote} data-reveal>
            All research students listed are supervised at the University of Salford.
          </p>
          <div className={styles.people} data-reveal>
            <div>
              <h3>Current research students</h3>
              <ul data-stagger>
                {supervision.current.map((s) => (
                  <li key={s.name}>
                    <span className={styles.personName}>
                      {s.name} <span className={styles.degree}>{s.degree}</span>
                    </span>
                    <span>{s.topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Completed doctorates</h3>
              <ul data-stagger>
                {supervision.completed.map((s) => (
                  <li key={s.name}>
                    <span className={styles.personName}>
                      {s.name} <span className={styles.degree}>{s.degree}</span>
                    </span>
                    <span>{s.topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Current KTP Associates</h3>
              <ul data-stagger>
                {supervision.ktpAssociates.current.map((s) => (
                  <li key={s.name}>
                    <span className={styles.personName}>{s.name}</span>
                    <span>{s.topic}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Previous KTP Associates</h3>
              <ul data-stagger>
                {supervision.ktpAssociates.previous.map((s) => (
                  <li key={s.name}>
                    <span className={styles.personName}>{s.name}</span>
                    <span>{s.topic}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Publications ----------------------------------------------- */}
        <section id="publications" className={styles.section} aria-labelledby="pubs-h" data-spot>
          <span className={styles.spot} aria-hidden="true" />
          <SignalTrace seed={34} />
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Publications</p>
            <h2 id="pubs-h">Papers, 2015 to {Math.max(...publications.map((p) => p.year))}</h2>
            <p className={styles.intro}>
              Journal articles, conference papers and my PhD thesis. Citation counts are from Google
              Scholar ({scholarStats.asOf}). Titles link to the paper, or to a Scholar search where
              there is no DOI.
            </p>
          </div>
          <Coauthors />
          <div data-reveal>
            <Publications />
          </div>
        </section>

        {/* Editorial roles -------------------------------------------- */}
        <section
          id="editorial"
          className={`${styles.section} ${styles.tinted}`}
          aria-labelledby="editorial-h"
        >
          <div className={styles.sectionHead} data-scan>
            <p className={styles.eyebrow}>Editorial roles</p>
            <h2 id="editorial-h">Editorial boards and Special Issues</h2>
          </div>
          <div className={styles.people} data-reveal>
            <div>
              <h3>Current</h3>
              <ul data-stagger>
                {editorialRoles.current.map((r) => (
                  <li key={r.journal}>
                    <span className={styles.personName}>
                      {r.role},{" "}
                      <a href={r.url} target="_blank" rel="noreferrer">
                        {r.journal}
                      </a>{" "}
                      ({r.publisher})
                    </span>
                    <span>{r.period}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Previous</h3>
              <ul data-stagger>
                {editorialRoles.previous.map((r) => (
                  <li key={r.issue}>
                    <span className={styles.personName}>
                      {r.role}, {r.journal} ({r.publisher})
                    </span>
                    <span>
                      Special Issue:{" "}
                      <a href={r.url} target="_blank" rel="noreferrer">
                        {r.issue}
                      </a>
                    </span>
                    <span>{r.period}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Contact ---------------------------------------------------- */}
        <section id="contact" className={styles.contact} aria-labelledby="contact-h">
          <EmbeddingBackdrop />
          <div className={styles.contactInner} data-reveal>
          <p className={styles.eyebrow}>Contact</p>
          <h2 id="contact-h">
            Working on a vision or language problem? I&apos;m open to KTPs, PhD applicants and
            industry collaboration.
          </h2>
          <a className={styles.email} href={`mailto:${profile.email}`}>
            {profile.email}
          </a>
          <ul className={styles.contactLinks}>
            <li>
              <a href={profile.links.salford} target="_blank" rel="noreferrer">
                University of Salford profile
              </a>
            </li>
            <li>
              <a href={profile.links.repository} target="_blank" rel="noreferrer">
                Salford research repository
              </a>
            </li>
            <li>
              <a href={profile.links.scholar} target="_blank" rel="noreferrer">
                Google Scholar
              </a>
            </li>
            <li>
              <a href={profile.links.orcid} target="_blank" rel="noreferrer">
                ORCID
              </a>
            </li>
            <li>
              <a href={profile.links.github} target="_blank" rel="noreferrer">
                GitHub
              </a>
            </li>
            <li>
              <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
                LinkedIn
              </a>
            </li>
          </ul>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <span>
          © {new Date().getFullYear()} {profile.honorific} {profile.name}
        </span>
        <span>{profile.school}, {profile.university}, Salford, UK</span>
      </footer>
      <Reveal />
      <Interactions />
      <LossCurve />
    </div>
  );
}
