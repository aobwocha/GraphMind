import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { Logo } from "./Logo";
import styles from "./NavbarComponent.module.css";

const signedInLinks = [
  { label: "Graph", to: "/graphview" },
  { label: "Table", to: "/tableview" },
  { label: "Profile", to: "/userview" },
];

const signedOutLinks = [
  { label: "Log in", to: "/login" },
  { label: "Register", to: "/register" },
];

export const Navbar = () => {
  const { isAuthorized } = useAuth();
  const links = isAuthorized ? signedInLinks : signedOutLinks;

  return (
    <header className={styles.header}>
      <nav className={styles.navbar} aria-label="Main">
        <Link to="/" className={styles.brand}>
          <Logo />
          <span>GraphMind</span>
        </Link>
        <ul className={styles.links}>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                className={({ isActive }) =>
                  `${styles.link} ${isActive ? styles.active : ""}`
                }
              >
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
};

export default Navbar;
