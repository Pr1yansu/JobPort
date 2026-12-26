import { Logo } from "@/components/brand/logo";
import { AccountMenu } from "./account-menu";
import { MainNav } from "./main-nav";
import { Role } from "./pages";

type TopBarProps = {
  name: string;
  image?: string | null;
  role: Role;
};

export function TopBar({ name, image, role }: TopBarProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-line bg-card">
      <div className="mx-auto flex h-16 max-w-page items-center gap-10 px-5 md:h-[72px] md:px-10">
        <Logo />
        <MainNav role={role} />
        <AccountMenu name={name} image={image} role={role} />
      </div>
    </header>
  );
}
