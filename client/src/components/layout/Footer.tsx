export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-auto border-t border-[#E4E6DF] bg-[#FAF9F6]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-5 py-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-semibold tracking-tight text-[#465640]">
          Pebble &amp; Paper™
        </p>
        <p className="text-sm text-[#62685F]">
          © {year} Pebble &amp; Paper. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
