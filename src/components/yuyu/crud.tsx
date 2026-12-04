import { useState, type ReactNode } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { newId } from "@/lib/store";

export interface Field<T> { key: keyof T & string; label: string; type?: "text" | "number" | "date" | "textarea" | "select" | "url"; options?: string[] }

export function RecordDialog<T extends { id: string }>({ title, editing, fields, onChange, onClose, onSave }: {
  title: string;
  editing: T | null;
  fields: Field<T>[];
  onChange: (item: T) => void;
  onClose: () => void;
  onSave: () => void;
}) {
  return (
    <Dialog open={!!editing} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-3xl">
        <DialogHeader><DialogTitle>{title}</DialogTitle></DialogHeader>
        {editing && (
          <form className="grid gap-3" onSubmit={(event) => { event.preventDefault(); onSave(); }}>
            {fields.map((field) => {
              const value = editing[field.key] as unknown as string | number;
              const set = (next: string) => onChange({ ...editing, [field.key]: field.type === "number" ? Number(next) : next });
              return (
                <div key={field.key} className="grid gap-1">
                  <Label htmlFor={`field-${field.key}`}>{field.label}</Label>
                  {field.type === "textarea" ? <Textarea id={`field-${field.key}`} value={String(value ?? "")} onChange={(event) => set(event.target.value)} />
                    : field.type === "select" ? (
                      <select id={`field-${field.key}`} value={String(value ?? "")} onChange={(event) => set(event.target.value)} className="h-9 rounded-md border border-input bg-background px-3 text-sm">
                        {field.options?.map((option) => <option key={option}>{option}</option>)}
                      </select>
                    ) : <Input id={`field-${field.key}`} type={field.type ?? "text"} value={String(value ?? "")} onChange={(event) => set(event.target.value)} />}
                </div>
              );
            })}
            <Button type="submit" className="rounded-full">Salvar</Button>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

export function CrudSection<T extends { id: string }>({ title, items, fields, onChange, empty, render }: {
  title: string; items: T[]; fields: Field<T>[]; onChange: (items: T[]) => void; empty: T;
  render?: (item: T) => ReactNode;
}) {
  const [editing, setEditing] = useState<T | null>(null);
  const save = () => {
    if (!editing) return;
    const exists = items.some((item) => item.id === editing.id);
    onChange(exists ? items.map((item) => (item.id === editing.id ? editing : item)) : [...items, editing]);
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
                  <div className="truncate font-semibold">{shown[0] ? String(item[shown[0].key] ?? "") : ""}</div>
                  <div className="truncate text-xs text-muted-foreground">
                    {shown.slice(1).map((field) => String(item[field.key] ?? "") || "Em breve").join(" · ")}
                  </div>
                </>
              )}
            </div>
            <div className="flex shrink-0 gap-1">
              <Button size="icon" variant="ghost" aria-label={`Editar ${title}`} onClick={() => setEditing({ ...item })}><Pencil className="size-4" /></Button>
              <Button size="icon" variant="ghost" aria-label={`Excluir ${title}`} onClick={() => onChange(items.filter((current) => current.id !== item.id))}><Trash2 className="size-4 text-destructive" /></Button>
            </div>
          </li>
        ))}
      </ul>
      <RecordDialog title={title} editing={editing} fields={fields} onChange={setEditing} onClose={() => setEditing(null)} onSave={save} />
    </section>
  );
}
