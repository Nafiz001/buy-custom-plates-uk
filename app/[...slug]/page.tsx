import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import Navbar from "@/components/Navbar";
import PageBuilder from "@/components/PageBuilder";
import { SiteFooter } from "@/components/LowerSections";
import { Markdown } from "@/lib/markdown";
import { allPages, pageSchema } from "@/lib/pages";

type Props = { params: Promise<{ slug: string[] }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return [...allPages().keys()].filter((p) => p !== "/").map((p) => ({ slug: p.slice(1).split("/") }));
}

const find = async (params: Props["params"]) => allPages().get(`/${(await params).slug.join("/")}`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await find(params);
  if (!page) return {};
  return {
    title: page.meta.meta_title,
    description: page.meta.meta_description,
    alternates: { canonical: page.meta.canonical },
  };
}

export default async function ContentPage({ params }: Props) {
  const page = await find(params);
  if (!page) notFound();

  const schema = pageSchema(page.file);
  const crumbs = schema["@graph"].find((g) => g["@type"] === "BreadcrumbList")?.itemListElement ?? [];

  /* intro = everything before the first "##"; each "##" block after it becomes its own section */
  const [intro, ...sections] = page.body.split(/^(?=## )/m).map((s) => s.trim());
  const introText = page.body.startsWith("## ") ? "" : intro;
  const blocks = page.body.startsWith("## ") ? [intro, ...sections] : sections;
  const selling = Boolean(page.meta.builder_finish);

  return (
    <>
      <Navbar />
      <main className="pg">
        <header className="pg-hero">
          <div className={`container pg-hero-grid ${selling ? "pg-hero-split" : ""}`}>
            <div>
              <nav aria-label="Breadcrumb">
                <ol className="pg-crumbs">
                  {crumbs.map((c, i) => (
                    <li key={c.item}>
                      {i === crumbs.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={new URL(c.item).pathname}>{i === 0 ? "Home" : c.name}</Link>}
                    </li>
                  ))}
                </ol>
              </nav>
              <h1>{page.title}</h1>
              <div className="pg-intro">
                <Markdown source={introText} />
              </div>
            </div>
            {selling && (
              <div className="pg-plates" aria-hidden="true">
                <Image src="/plate-white.webp" alt="" width={1800} height={444} sizes="(min-width: 1024px) 38vw, 90vw" priority />
                <Image src="/plate-yellow.webp" alt="" width={1800} height={444} sizes="(min-width: 1024px) 38vw, 90vw" priority />
              </div>
            )}
          </div>
        </header>

        <PageBuilder finish={page.meta.builder_finish} format={page.meta.builder_format} characters={page.meta.builder_characters} />

        <div className="container pg-body">
          {blocks.map((b) => (
            <section key={b.split("\n")[0]} className={/^## (Related pages|Browse plate options)/.test(b) ? "pg-card pg-related" : "pg-card"}>
              <Markdown source={b} />
            </section>
          ))}
        </div>
      </main>
      <SiteFooter />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />
    </>
  );
}
