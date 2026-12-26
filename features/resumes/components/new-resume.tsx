"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation } from "convex/react";
import { Plus } from "lucide-react";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { api } from "@/convex/_generated/api";

/** A blank sheet. It starts a resume with what JobPort already knows and opens it. */
export function NewResume() {
  const router = useRouter();
  const { data: session } = useSession();
  const create = useMutation(api.resume.createResume);
  const [starting, setStarting] = useState(false);

  const start = async () => {
    setStarting(true);
    try {
      const id = await create({
        title: "",
        basicDetails: {
          fullName: session?.user.name ?? "",
          contactEmail: session?.user.email ?? "",
          phone: "",
          address: "",
        },
      });
      router.push(`/dashboard/resume/${id}`);
    } catch {
      toast.error("That didn't work. Please try again.");
      setStarting(false);
    }
  };

  return (
    <button
      type="button"
      onClick={start}
      disabled={starting}
      className="group flex w-full flex-col gap-3 text-left disabled:opacity-60"
    >
      <span
        aria-hidden="true"
        className="grid aspect-[1/1.3] w-full place-items-center rounded-xl border-2 border-dashed border-ink/25 transition-[transform,border-color,background-color] duration-300 ease-hoist group-hover:-translate-y-1 group-hover:border-blue group-hover:bg-sky"
      >
        <span className="grid size-14 place-items-center rounded-full bg-blue text-white">
          <Plus className="size-6" />
        </span>
      </span>
      <strong className="text-[17px] leading-snug group-hover:text-blue">New resume</strong>
    </button>
  );
}
