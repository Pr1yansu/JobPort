/** The town of an address: "Park Street, Kolkata" is in Kolkata. */
export const cityOf = (address: string | null | undefined) =>
  address?.split(",").pop()?.trim() || "";

/** "Kestrel Pay, Kolkata", or only the name when there is no address. */
export const nameAndCity = (company: { name: string; address?: string | null }) =>
  [company.name, cityOf(company.address)].filter(Boolean).join(", ");
