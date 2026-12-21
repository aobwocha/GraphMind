import { Link } from "react-router-dom";
import styles from "./Button.module.css";

/** Renders a link when it has a `to`, and a button otherwise. */
export function Button({ variant = "secondary", size = "md", to, className = "", ...props }) {
  const classes = `${styles.button} ${styles[variant]} ${styles[size]} ${className}`;

  if (to) return <Link to={to} className={classes} {...props} />;
  return <button type="button" className={classes} {...props} />;
}
