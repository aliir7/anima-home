import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  specs: Record<string, string>;
};

export function ProductSpecs({ specs }: Props) {
  const entries = Object.entries(specs);

  if (entries.length === 0) return null;

  return (
    <Card className="rounded-2xl border-border gap-4 py-5 shadow-none">
      <CardHeader className="pb-3">
        <CardTitle className="text-foreground text-base">مشخصات فنی</CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {entries.map(([label, value]) => (
          <div key={label} className="grid grid-cols-2 gap-3 border-b border-border pb-3 last:border-0 last:pb-0 text-sm">
            <span className="text-muted-foreground">{label}</span>
            <span className="text-sm font-medium break-words">{value}</span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
