/** The headline of pages that are a form or a list. */
export const PageTitle = ({ children }: { children: React.ReactNode }) => (
  <h1 className="text-balance text-4xl font-bold leading-[1.02] tracking-[-0.04em] md:text-[52px]">
    {children}
  </h1>
);
