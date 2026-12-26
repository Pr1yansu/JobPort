import { Logo } from "@/components/brand/logo";
import { FlagLine } from "@/components/flags/flag-line";

type AuthFrameProps = {
  word: string;
  title: string;
  text: string;
  children: React.ReactNode;
};

/** Flags and the promise on one side, the way in on the other. */
export function AuthFrame({ word, title, text, children }: AuthFrameProps) {
  return (
    <div className="flex min-h-screen flex-col lg:flex-row">
      <section className="flex flex-col justify-between gap-8 overflow-hidden bg-sky px-5 pb-9 pt-6 sm:px-14 lg:w-[57%] lg:gap-12 lg:pb-14 lg:pt-12">
        <Logo className="self-start" />
        <FlagLine word={word} label={`${word}, spelled in signal flags`} />
        <div className="flex flex-col gap-4">
          <h1 className="text-balance text-[44px] font-bold leading-[.98] tracking-[-0.045em] sm:text-6xl xl:text-[76px]">
            {title}
          </h1>
          <p className="max-w-[40ch] text-lg leading-snug text-ink/80 sm:text-xl">{text}</p>
        </div>
      </section>
      <section className="flex flex-1 flex-col justify-center px-5 py-10 sm:px-14 lg:py-12">
        <div className="mx-auto flex w-full max-w-[520px] flex-col gap-8">{children}</div>
      </section>
    </div>
  );
}
