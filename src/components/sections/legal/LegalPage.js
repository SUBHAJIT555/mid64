import Link from "next/link";

const slugify = (text) =>
  text
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const Block = ({ block }) => {
  if (typeof block === "string") return <p>{block}</p>;
  if (block.list)
    return (
      <ul className="legal-list">
        {block.list.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  if (block.sub) return <h5 className="legal-subheading">{block.sub}</h5>;
  if (block.note) return <p className="legal-note">{block.note}</p>;
  return null;
};

const otherPolicies = [
  { name: "Terms & Conditions", href: "/terms-and-conditions" },
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Returns & Claims", href: "/returns-and-claims" },
];

const LegalPage = ({ doc, currentPath }) => {
  return (
    <div className="ltn__legal-area pt-100 pb-100">
      <div className="container">
        <div className="row">
          <div className="col-lg-4 d-none d-lg-block">
            <aside className="legal-toc">
              <h4 className="legal-toc-title">On this page</h4>
              <ol>
                {doc.sections.map(({ heading }, i) => (
                  <li key={i}>
                    <a href={`#${slugify(heading)}`}>{heading}</a>
                  </li>
                ))}
              </ol>
            </aside>
          </div>
          <div className="col-lg-8">
            <div className="legal-content">
              <p className="legal-meta">{doc.meta}</p>
              {doc.intro.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
              {doc.sections.map(({ heading, blocks }, i) => (
                <section
                  key={i}
                  id={slugify(heading)}
                  className="legal-section"
                >
                  <h3>
                    <span className="legal-num">{i + 1}.</span> {heading}
                  </h3>
                  {blocks.map((block, j) => (
                    <Block key={j} block={block} />
                  ))}
                </section>
              ))}
              <div className="legal-related">
                <h5>Related policies</h5>
                <ul>
                  {otherPolicies
                    .filter(({ href }) => href !== currentPath)
                    .map(({ name, href }) => (
                      <li key={href}>
                        <Link href={href}>{name}</Link>
                      </li>
                    ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LegalPage;
