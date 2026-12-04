import { hubUrl, currentApp, relatedApps } from "../lib/registry";
import type { RegistryApp } from "../lib/registry";

export default function RelatedToolsBar({ apps }: { apps: RegistryApp[] }) {
  const cards = relatedApps(apps);
  const blogSlug = currentApp(apps)?.blogSlug;
  const blog = blogSlug && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(blogSlug) ? hubUrl + "/blog/" + blogSlug : undefined;
  if (!cards.length && !blog) return null;

  return (
    <aside className="related" aria-labelledby="related-title">
      <div className="related__heading">
        <h2 id="related-title">Related tools</h2>
        {blog && <a className="text-link" href={blog}>Read build log</a>}
      </div>
      {!!cards.length && <div className="related__grid">
        {cards.map((app) => <a className="ui-card related__card" href={app.url} key={app.id}>
          <strong>{app.name}</strong><span>{app.tagline}</span>
        </a>)}
      </div>}
    </aside>
  );
}
