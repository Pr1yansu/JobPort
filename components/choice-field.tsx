import { Control, FieldPath, FieldValues } from "react-hook-form";
import { Choices } from "@/components/choices";
import { FormField, FormItem, FormMessage } from "@/components/ui/form";

type ChoiceFieldProps<Values extends FieldValues> = {
  control: Control<Values>;
  name: FieldPath<Values>;
  label: string;
  choices: { id: string; label: string }[];
};

/** Choices as part of a form. */
export function ChoiceField<Values extends FieldValues>({
  control,
  name,
  label,
  choices,
}: ChoiceFieldProps<Values>) {
  return (
    <FormField
      control={control}
      name={name}
      render={({ field }) => (
        <FormItem>
          <Choices
            legend={label}
            name={name}
            choices={choices}
            value={field.value}
            onChange={field.onChange}
          >
            <FormMessage />
          </Choices>
        </FormItem>
      )}
    />
  );
}
