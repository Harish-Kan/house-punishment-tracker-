/** Dark brown band at the bottom of the full-page western layouts. */
export function SheriffFooter({ houseName, houseCreatedAt }: { houseName: string; houseCreatedAt: string }) {
  return (
    <footer className="sf-footer sf-pad relative z-10 flex flex-col items-center justify-between gap-2 py-6 text-center sm:flex-row sm:text-left">
      <span className="sf-heading !text-[#e9d8b4] text-xl">{houseName} Sheriff's Office</span>
      <span className="text-sm">Est. {new Date(houseCreatedAt).getFullYear()}</span>
      <span className="text-sm italic">All outlaws listed are housemates.</span>
    </footer>
  );
}
