import { Button } from "../components/Button";
import { Navbar } from "../components/NavbarComponent";
import styles from "../styles/page.module.css";

function NotFoundPage() {
  return (
    <>
      <Navbar />
      <main className={styles.narrow}>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.lead}>
          This address does not match any page in GraphMind.
        </p>
        <Button variant="primary" size="lg" to="/">
          Go to the home page
        </Button>
      </main>
    </>
  );
}

export default NotFoundPage;
