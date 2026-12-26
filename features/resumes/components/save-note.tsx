export const SaveNote = ({ saving }: { saving: boolean }) => (
  <p role="status" className="text-[15px] text-soft">
    {saving ? "Saving" : "Saved"}
  </p>
);
