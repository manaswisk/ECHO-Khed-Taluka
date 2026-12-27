
import { useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";
import "./Navbar.css";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { language, toggleLanguage, t } = useLanguage();

  const isMarathi = language === "mr";

  const navLinks = [
    { name: t("explore"), href: "/explore" },
    { name: t("report"), href: "/report" },
    { name: t("myReports"), href: "/my-reports" },
    {
      name: isMarathi ? "तक्रार ट्रॅक करा" : "Track Report",
      href: "/track-report"
    },
    { name: t("insights"), href: "/insights" },
    { name: t("communityMap"), href: "/issue-map" },
    {
      name: isMarathi ? "प्रशासक लॉगिन" : "Admin Login",
      href: "/admin-login"
    }
  ];

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <Link to="/" className="nav-logo" onClick={closeMenu}>
        <img
          src="/echo-logo.webp"
          alt="ECHO - Khed Taluka"
        />
      </Link>

      <nav
        id="main-navigation"
        className={menuOpen ? "nav-links active" : "nav-links"}
        aria-label="Main navigation"
      >
        {navLinks.map((link) => (
          <NavLink
            key={link.href}
            to={link.href}
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              isActive ? "nav-active" : ""
            }
          >
            {link.name}
          </NavLink>
        ))}

        <button
          className="language-btn"
          onClick={() => {
            toggleLanguage();
            closeMenu();
          }}
          type="button"
          aria-label="Change language"
        >
          {language === "en" ? "मराठी" : "English"}
        </button>
      </nav>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={menuOpen}
        aria-controls="main-navigation"
        type="button"
      >
        {menuOpen ? <X /> : <Menu />}
      </button>
    </header>
  );
}

export default Navbar;
