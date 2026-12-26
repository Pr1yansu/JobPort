import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type Options = {
  /** What the button does, in its own words. */
  yes?: string;
  /** Red, for what can't be taken back. */
  danger?: boolean;
};

type Question = {
  title: string;
  description: string;
  answer: (yes: boolean) => void;
};

/** Asks before something happens: `if (!(await confirm())) return;` */
export const useConfirm = (
  defaultTitle: string,
  defaultDescription: string,
  { yes = "Continue", danger = true }: Options = {}
) => {
  const [question, setQuestion] = useState<Question>();

  const confirm = (title = defaultTitle, description = defaultDescription) =>
    new Promise<boolean>((answer) => setQuestion({ title, description, answer }));

  const answer = (yes: boolean) => {
    question?.answer(yes);
    setQuestion(undefined);
  };

  const ConfirmDialog = () => (
    <Dialog open={!!question} onOpenChange={(open) => !open && answer(false)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{question?.title}</DialogTitle>
          <DialogDescription>{question?.description}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="ghost" onClick={() => answer(false)}>
            Cancel
          </Button>
          <Button variant={danger ? "destructive" : "default"} onClick={() => answer(true)}>
            {yes}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );

  return [ConfirmDialog, confirm] as const;
};
