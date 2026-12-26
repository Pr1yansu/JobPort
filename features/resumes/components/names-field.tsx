import { useId, useState } from "react";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Field, Item } from "../section-kinds";

type NamesFieldProps = {
  field: Field;
  items: Item[];
  onChange: (items: Item[]) => void;
};

/** Names with commas in between, like "Java, Spring Boot, PostgreSQL". */
export function NamesField({ field: { key, label }, items, onChange }: NamesFieldProps) {
  const id = useId();
  const [text, setText] = useState(() => items.map((item) => item[key]).join(", "));

  const change = (text: string) => {
    setText(text);
    const names = text.split(",").map((name) => name.trim()).filter(Boolean);
    onChange(names.map((name) => items.find((item) => item[key] === name) ?? { [key]: name }));
  };

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}, with commas in between</Label>
      <Textarea id={id} rows={5} value={text} onChange={(event) => change(event.target.value)} />
    </div>
  );
}
