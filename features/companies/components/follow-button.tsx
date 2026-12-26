import { Button, ButtonProps } from "@/components/ui/button";
import { useFollowCompany } from "../api/use-company";

type FollowButtonProps = Pick<ButtonProps, "size" | "className"> & {
  company: { id: string; name: string; following: boolean };
};

export function FollowButton({ company, ...button }: FollowButtonProps) {
  const { mutate: follow, isPending } = useFollowCompany();

  return (
    <Button
      {...button}
      variant={company.following ? "secondary" : "outline"}
      disabled={isPending}
      aria-pressed={company.following}
      aria-label={`${company.following ? "Following" : "Follow"} ${company.name}`}
      onClick={() => follow(company.id)}
    >
      {company.following ? "Following" : "Follow"}
    </Button>
  );
}
