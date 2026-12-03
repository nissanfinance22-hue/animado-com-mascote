import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/store";

export interface Field<T> { key: keyof T & string; label: string; type?: "text" | "number" | "date" | "textarea" | "select"; options?: string[] }

export function CrudSection<T extends { id: string }>({ title, items, fields, onChange, empty, render }: {
  title: string; items: T[]; fields: Field<T>[]; onChange: (items: T[]) => void; empty: T;
  render?: (item: T) => React.ReactNode;
}) {
  const [editing, setEditing] = useState<T | null>(null);
  const save = () => {
    if (!editing) return;
    const exists = items.some((i) => i.id === editing.id);
    onChange(exists ? items.map((i) => (i.id === editing.id ? editing : i)) : [...items, editing]);
    setEditing(null);
  };
  const shown = fields.slice(0, 4);
  return (
    <section className="rounded-3xl bg-card p-4 shadow-soft sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-lg font-semibold">{title}</h2>
        <Button size="sm" className="rounded-full" onClick={() => setEditing({ ...empty, id: newId() })}><Plus className="size-4" /> Novo</Button>
      </div>
      {items.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">Nada cadastrado ainda.</p>}
      <ul className="grid gap-2">
        {items.map((item) => (
          <li key={item.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-2xl bg-muted/60 px-4 py-3">
            <div className="min-w-0">
              {render ? render(item) : (
                <>
                  <div className="truncate font-semibold">{String(item[shown[0]!.key] ?? "")}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {shown.slice(1).map((f) => String(item[f.key] ?? "") || "Em breve").join(" · ")}
                  </div>
                </>
              )}
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => setEditing(item)}><Pencil className="size-4" /></Button>
              <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => onChange(items.filter((i) => i.id !== item.id))}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          </li>
        ))}
      </ul>
      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl">
          <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
          {editing && (
            <div className="grid gap-3">
              {fields.map((f) => {
                const v = editing[f.key] as unknown as string | number;
                const set = (val: string) => setEditing({ ...editing, [f.key]: f.type === "number" ? Number(val) : val });
                return (
                  <div key={f.key} className="grid gap-1">
                    <Label htmlFor={f.key}>{f.label}</Label>
                    {f.type === "textarea" ? <Textarea id={f.key} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />
                      : f.type === "select" ? (
                        <select id={f.key} value={String(v ?? "")} onChange={(e) => set(e.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                          {f.options?.map((o) => <option key={o}>{o}</option>)}
                        </select>
                      ) : <Input id={f.key} type={f.type ?? "text"} value={String(v ?? "")} onChange={(e) => set(e.target.value)} />}
                  </div>
                );
              })}
              <Button className="rounded-full" onClick={save}>Salvar</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
