"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useRegister } from "@/features/auth/api/use-register";
import { useSignIn } from "@/features/auth/api/use-sign-in";
import { registerSchema } from "@/schema/auth";
import { TextField } from "@/components/ui/text-field";

export default function RegisterForm() {
  const { mutate, isPending } = useRegister();
  const { enter, signingIn } = useSignIn();
  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const register = (values: z.infer<typeof registerSchema>) =>
    mutate(values, {
      onSuccess: ({ success }) => {
        if (success) enter(values);
      },
    });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(register)} className="flex flex-col gap-4">
        <TextField control={form.control} name="name" label="Name" autoComplete="name" />
        <TextField
          control={form.control}
          name="email"
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
        />
        <TextField
          control={form.control}
          name="password"
          label="Password"
          type="password"
          autoComplete="new-password"
        />
        <Button type="submit" size="lg" disabled={isPending || !!signingIn}>
          Create account
        </Button>
      </form>
    </Form>
  );
}
