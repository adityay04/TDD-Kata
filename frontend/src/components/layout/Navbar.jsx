
import { useContext, useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { AuthContext } from "../../features/auth/auth-context";

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  const links = [
    { label: "Home", path: "/" },
    { label: "Events", path: "/events" },
    { label: "My bookings", path: "/my-bookings" },
    ...(user?.role === "admin"
      ? [{ label: "Admin", path: "/admin" }]
      : []),
  ];

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/login");
  };

  const linkClass = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-semibold transition ${
      isActive
        ? "border border-[#2e5bff]/15 bg-[#2e5bff]/10 text-[#2e5bff]"
        : "text-[#606060] hover:bg-[#f7f6f6] hover:text-[#201f20]"
    }`;

  const initials = (user?.name || user?.email || "User")
    .split(/[\s@]+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-[#e0e0df] bg-[#ffffff]/95 backdrop-blur-xl">
      <nav className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between px-4 sm:px-8">
        <NavLink
          to="/"
          onClick={() => setIsMenuOpen(false)}
          className="flex items-center"
          aria-label="TDD KATA homepage"
        >
          <span className="text-lg font-black tracking-tight text-[#201f20]">
            TDD<span className="text-[#2e5bff]"> KATA</span>
          </span>
        </NavLink>

        <div className="hidden items-center gap-2 md:flex">
          {links.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="hidden items-center gap-4 md:flex">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[#2e5bff]/25 bg-[#2e5bff]/10 text-xs font-black text-[#2e5bff]" aria-hidden="true">
            {initials}
          </span>
          <div className="max-w-36 text-right">
            <p className="truncate text-xs font-semibold text-[#201f20]">
              {user?.name || "Welcome"}
            </p>
            <p className="truncate text-[10px] text-[#606060]">
              {user?.email || ""}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-lg border border-[#e0e0df] px-4 py-2 text-xs font-semibold text-[#606060] transition hover:border-red-400/40 hover:text-red-600"
          >
            Log out
          </button>
        </div>

        <button
          type="button"
          aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen((current) => !current)}
          className={`rounded-lg border border-[#e0e0df] px-3 py-2 text-sm text-[#201f20] transition-transform duration-200 md:hidden ${isMenuOpen ? "rotate-90" : "rotate-0"}`}
        >
          {isMenuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="mobile-menu-enter border-t border-[#e0e0df] bg-[#f7f6f6] px-4 py-4 md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-2">
            {links.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                onClick={() => setIsMenuOpen(false)}
                className={linkClass}
              >
                {link.label}
              </NavLink>
            ))}

            <div className="my-2 border-t border-[#e0e0df]" />

            <p className="px-3 text-xs font-semibold text-[#201f20]">
              {user?.name || user?.email || "Welcome"}
            </p>

            <button
              type="button"
              onClick={handleLogout}
              className="rounded-lg px-3 py-3 text-left text-sm font-semibold text-red-600 hover:bg-red-500/10"
            >
              Log out
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
