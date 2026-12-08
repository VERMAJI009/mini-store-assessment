import { Link, NavLink } from "react-router";
import { useAppSelector } from "../../store";
import { ShoppingCart } from "lucide-react";

const navItems = [
  { label: "Shop", to: "/shop" },
  { label: "Account", to: "/account" },
];

export default function Navbar() {
  const itemCount = useAppSelector((state) =>
    state.cart.items.reduce((total, item) => total + item.quantity, 0),
  );

  return (
    <header className="border-b border-[#E4E6DF] bg-[#FAF9F6]">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5 sm:py-5">
        <Link
          to="/"
          className="text-xl font-semibold tracking-tight sm:text-2xl"
        >
          Pebble &amp; Paper
        </Link>

        <nav className="flex items-center gap-4 sm:gap-7">
          {navItems.map(({ label, to }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                isActive
                  ? "text-sm font-semibold text-[#465640] underline underline-offset-4 sm:text-base"
                  : "text-sm font-medium text-[#62685F] hover:text-[#465640] sm:text-base"
              }
            >
              {label}
            </NavLink>
          ))}

          <NavLink
            to="/cart"
            title={`Cart (${itemCount})`}
            className={({ isActive }) =>
              `relative grid size-10 place-items-center rounded-lg text-[#465640] hover:bg-[#E9EDE3] ${
                isActive ? "bg-[#E9EDE3]" : ""
              }`
            }
          >
            <ShoppingCart size={25} strokeWidth={2.1} />

            {itemCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-[#465640] px-1 text-[11px] font-semibold leading-none text-white ring-2 ring-[#FAF9F6]">
                {itemCount}
              </span>
            )}
          </NavLink>
        </nav>
      </div>
    </header>
  );
}
