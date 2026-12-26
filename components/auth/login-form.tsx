"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Form } from "@/components/ui/form";
import { useSignIn } from "@/features/auth/api/use-sign-in";
import { loginSchema } from "@/schema/auth";
import { TextField } from "@/components/ui/text-field";

export default function LoginForm() {
  const { enter, signingIn } = useSignIn();
  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(enter)} className="flex flex-col gap-4">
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
          autoComplete="current-password"
        />
        <Button type="submit" size="lg" disabled={!!signingIn}>
          {signingIn ? "Signing in" : "Sign in"}
        </Button>
      </form>
    </Form>
  );
}
