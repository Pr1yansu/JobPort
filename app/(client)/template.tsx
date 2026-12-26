/** Next makes a new template for every page, so each one arrives with a short rise. */
const PageArrival = ({ children }: { children: React.ReactNode }) => (
  <div className="animate-arrive">{children}</div>
);

export default PageArrival;
