import { jwtDecode } from "jwt-decode";
import { Button } from "../../../shared/components/Button";
import { Navbar } from "../../../shared/components/NavbarComponent";
import { ACCESS_TOKEN } from "../../../shared/helpers/constants";
import { useAuth } from "../../../shared/hooks/useAuth";
import pageStyles from "../../../shared/styles/page.module.css";
import styles from "../styles/UserPage.module.css";

function readToken() {
  try {
    return jwtDecode(localStorage.getItem(ACCESS_TOKEN));
  } catch {
    return {};
  }
}

function UserPage() {
  const { user, logout } = useAuth();
  const { sub, exp } = readToken();

  return (
    <>
      <Navbar />
      <main className={pageStyles.narrow}>
        <h1 className={pageStyles.title}>Your profile</h1>
        <dl className={styles.details}>
          <div>
            <dt>Username</dt>
            <dd>{sub || user?.username || "Unknown"}</dd>
          </div>
          <div>
            <dt>Access token expires</dt>
            <dd>
              {exp
                ? new Date(exp * 1000).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })
                : "Unknown"}
            </dd>
          </div>
        </dl>
        <Button size="lg" onClick={logout}>
          Log out
        </Button>
      </main>
    </>
  );
}

export default UserPage;
