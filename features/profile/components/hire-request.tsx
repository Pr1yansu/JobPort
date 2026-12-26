"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";
import { client } from "@/lib/rpc";

/** Asks the admins to let this person hire. */
export function HireRequest() {
  const [ConfirmDialog, confirm] = useConfirm(
    "Ask to hire?",
    "An admin looks at your account. Once they say yes, you can add your company and post jobs.",
    { yes: "Send request", danger: false }
  );

  const {
    mutate: send,
    isPending,
    isSuccess,
  } = useMutation({
    mutationFn: async () => {
      const response = await client.api.data.jobs.applyAsRecruiter.$post();
      const { success, message } = await response.json();
      if (!success) throw new Error(message);
      return message;
    },
    onSuccess: (message) => {
      toast.success(message);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return (
    <>
      <Button
        variant="outline"
        disabled={isPending || isSuccess}
        onClick={async () => {
          if (await confirm()) send();
        }}
      >
        {isSuccess ? "Request sent" : "Ask to hire"}
      </Button>
      <ConfirmDialog />
    </>
  );
}
