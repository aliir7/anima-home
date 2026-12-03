type ContentsItem = { id: string; title: string };

export default function TableOfContents({ items }: { items: readonly ContentsItem[] }) {
  return (
    <aside className="bg-card border-border self-start rounded-2xl border p-4 lg:sticky lg:top-6 lg:p-5">
      <details className="group lg:hidden">
        <summary className="text-foreground min-h-11 cursor-pointer py-2 font-semibold">فهرست مطالب</summary>
        <ContentsLinks items={items} />
      </details>
      <div className="hidden lg:block">
        <p className="text-foreground mb-4 font-semibold">فهرست مطالب</p>
        <ContentsLinks items={items} />
      </div>
    </aside>
  );
}

function ContentsLinks({ items }: { items: readonly ContentsItem[] }) {
  return (
    <nav aria-label="فهرست مطالب">
      <ul className="space-y-2">
        {items.map(({ id, title }) => (
          <li key={id}>
            <a href={`#${id}`} className="text-muted-foreground hover:text-primary focus-visible:outline-ring block rounded-md px-2 py-2 text-sm leading-6 focus-visible:outline-2">
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
