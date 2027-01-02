/* eslint-disable @next/next/no-img-element -- generated badge SVGs */
import Link from "@/components/Link";
import { CopyField } from "@/components/CopyField";
import { PromptField } from "@/components/guide/BadgeMaker";
import { JsonLd } from "@/components/JsonLd";
import { Shell } from "@/components/SiteChrome";
import { appUrl, ART } from "@/lib/config";
import { bannerCode } from "@/lib/guide";
import { article, crumbs, pageMeta } from "@/lib/seo";
import { rich } from "@/components/Rich";
import { inLang, msg } from "@/lib/lang";
import { pageT } from "@/lib/words";

// one page for each language, made ahead of time
export const dynamicParams = false;
export { everyLang as generateStaticParams } from "@/lib/words";

type Props = { params: Promise<{ lang: string }> };

const path = "/github-profile-readme";
const title = msg("How to make a good GitHub profile README");
const description = msg("Create the profile repository, write an introduction people finish reading, show real open source work, and get useful help from an AI assistant. With a template to copy.");
export const generateMetadata = async ({ params }: Props) => {
  const t = await pageT(params);
  return pageMeta({ t, title: t(title), description: t(description), path });
};

const PARTS: [string, string][] = [["create", msg("Create the repository")], ["write", msg("Write the first three lines")], ["projects", msg("Show two or three projects")], ["open-source", msg("Prove your open source work")], ["badges", msg("Go easy on badges")], ["assistant", msg("Get help from an AI assistant")], ["template", msg("Copy the template")]];

export default async function ProfileReadme({ params }: Props) {
  const base = appUrl(), t = await pageT(params), here = inLang(t.lang, path);
  const template = `# Hi, I'm YOUR NAME

I build WHAT YOU BUILD for WHO USES IT.
Right now I'm working on ONE THING.
You can reach me at LINK.

## Projects

- [PROJECT](LINK): what it does for the person using it
- [PROJECT](LINK): what it does for the person using it

## Open source

${bannerCode(base, "YOUR_USERNAME")}
`;
  return (
    <Shell>
      <JsonLd graph={[article(t(title), t(description), here), crumbs(t("GitHub profile README guide"), here)]} />
      <main className="mx-auto max-w-6xl px-4 pt-6 pb-24 sm:px-8">
        <h1 className="max-w-4xl text-[clamp(2.4rem,5.4vw,4.4rem)] leading-[0.96] text-balance">{t(title)}</h1>
        <p className="mt-5 max-w-2xl text-xl leading-relaxed text-ink-soft">{t("A profile README is the page people see when they open your GitHub profile. The good ones say who you are in a few lines and back it up with work you can click.")}</p>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-16 lg:grid-cols-[minmax(0,1fr)_260px]">
          <article className="words min-w-0">
            <h2 id="create">{t("Create the repository")}</h2>
            <p>{t("GitHub shows the README of one special repository on your profile: the one named exactly like your username.")}</p>
            <ol>
              <li>{rich(t("Open {link} and type your own username as the repository name."), { link: <a href="https://github.com/new" rel="noopener">github.com/new</a> })}</li>
              <li>{t("Make it public and tick the option to add a README.")}</li>
              <li>{rich(t("Edit {file} and commit. It appears at the top of your profile."), { file: <code>README.md</code> })}</li>
            </ol>

            <h2 id="write">{t("Write the first three lines")}</h2>
            <p>{t("Most visitors read the top and leave, so put the useful part there: what you build, what you are working on now, and how to reach you. Be specific. “I work on the parser in a CSS compiler” tells more than “passionate full stack developer”.")}</p>

            <h2 id="projects">{t("Show two or three projects")}</h2>
            <p>{t("Pick the ones you would be happy to talk about in an interview. Give each a link and one sentence on what it does for the person using it. The rest are already in your repository list.")}</p>

            <h2 id="open-source">{t("Prove your open source work")}</h2>
            <p>{t("Pull requests that other projects merged are the strongest thing you can show, because someone else reviewed them and said yes. They are also hard to find on a profile, since they live in other people's repositories. You can show them in three ways:")}</p>
            <ul>
              <li><strong>{t("Link to them.")}</strong> {t("A line such as “Fixed a memory leak in PROJECT” with a link to the pull request needs no tools.")}</li>
              <li><strong>{t("Link to a search.")}</strong> {rich(t("{link} lists every merged pull request, your own repositories included."), { link: <code>https://github.com/pulls?q=is:pr+is:merged+author:USERNAME</code> })}</li>
              <li><strong>{t("Add a badge that counts them.")}</strong> {rich(t("{link} count only merges into projects you don't own, and each one links to its proof."), { link: <Link href="/readme-badges">{t("Open Pass's README badges")}</Link> })}</li>
            </ul>
            <div className="mt-6 flex flex-wrap gap-4">
              {[["merged", t("Merged pull requests")], ["projects", t("Projects helped")], ["landmark", t("Biggest project")]].map(([k, name]) => <img key={k} src={`/badge/demo/${k}.svg?still=1&${ART}`} alt={t("Sample badge: {name}", { name })} width={150} height={150} loading="lazy" className="h-auto w-[min(150px,28vw)]" />)}
            </div>

            <h2 id="badges">{t("Go easy on badges")}</h2>
            <p>{t("A wall of technology logos says little, and it pushes your work off the first screen. Keep a badge when it answers a question the reader has:")}</p>
            <ul>
              <li>{rich(t("Is this package maintained? A build or version badge from {link} answers that in a project's README."), { link: <a href="https://shields.io" rel="noopener">shields.io</a> })}</li>
              <li>{t("Has this person worked with others? One to four contribution badges answer that on a profile.")}</li>
            </ul>
            <p>{t("Give every picture alt text, so it still means something to a screen reader or when it doesn't load.")}</p>

            <h2 id="assistant">{t("Get help from an AI assistant")}</h2>
            <p>{t("ChatGPT, Claude, Copilot and Cursor are good at tightening your words and bad at knowing what you have done. Give them facts, or they will fill the gaps. This prompt points them at your real record:")}</p>
            <div className="mt-5"><PromptField base={base} /></div>
            <p>{t("Read the result before you commit it, and take out anything you couldn't explain to someone who asks.")}</p>

            <h2 id="template">{t("Copy the template")}</h2>
            <p>{t("Replace the words in capitals and delete any part you don't need.")}</p>
            <div className="mt-5"><CopyField value={template} label={t("Copy")} /></div>
            <p className="!mt-10"><Link href="/readme-badges" className="btn !text-white !no-underline">{t("Get your badges")}</Link></p>
          </article>
          <nav aria-label={t("On this page")} className="hidden pt-16 lg:block">
            <ul className="sticky top-8 grid gap-2.5 border-l border-line pl-5 text-[15px] font-semibold text-ink-soft">
              {PARTS.map(([id, name]) => <li key={id}><a href={`#${id}`} className="hover:text-accent">{t(name)}</a></li>)}
            </ul>
          </nav>
        </div>
      </main>
    </Shell>
  );
}
