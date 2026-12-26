import { useId } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Field, FLUENCY, fluencyOf, Item } from "../section-kinds";

const INPUT_TYPES = { text: "text", date: "date", link: "url", email: "email", phone: "tel" };

type EntryFieldProps = {
  field: Field;
  value: Item[string];
  onChange: (value: string | number) => void;
};

/** One labelled question of the resume. */
export function EntryField({ field: { label, kind }, value, onChange }: EntryFieldProps) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {kind === "long" ? (
        <Textarea
          id={id}
          rows={4}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : kind === "fluency" ? (
        <Select
          value={String(fluencyOf(value).level)}
          onValueChange={(level) => onChange(Number(level))}
        >
          <SelectTrigger id={id}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FLUENCY.map(({ level, word }) => (
              <SelectItem key={level} value={String(level)}>
                {word}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <Input
          id={id}
          type={INPUT_TYPES[kind]}
          value={kind === "date" ? String(value ?? "").slice(0, 10) : value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      )}
    </div>
  );
}
