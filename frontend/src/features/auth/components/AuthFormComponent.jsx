import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../../shared/components/Button";
import { Notice } from "../../../shared/components/Notice";
import { apiClient } from "../../../shared/helpers/api/client";
import { ACCESS_TOKEN, REFRESH_TOKEN } from "../../../shared/helpers/constants";
import { useAuth } from "../../../shared/hooks/useAuth";
import formStyles from "../../../shared/styles/form.module.css";
import pageStyles from "../../../shared/styles/page.module.css";

function AuthFormComponent({ method, route }) {
  const [username, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const isLogin = method === "login";
  const from = location.state?.from?.pathname || "/graphview";

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await apiClient.post(route, { username, password });

      if (isLogin) {
        localStorage.setItem(ACCESS_TOKEN, res.data.accessToken);
        localStorage.setItem(REFRESH_TOKEN, res.data.refreshToken);
        login({ username }, res.data.accessToken);
        navigate(from, { replace: true });
      } else {
        navigate("/login", { state: { registered: true } });
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.response?.data?.error ||
          "GraphMind could not reach the server. Check your connection and try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className={pageStyles.narrow}>
      <h1 className={pageStyles.title}>
        {isLogin ? "Log in" : "Create an account"}
      </h1>

      {location.state?.registered && !error && (
        <Notice kind="success">Account created. You can log in now.</Notice>
      )}

      <form className={formStyles.form} onSubmit={handleSubmit}>
        <div className={formStyles.field}>
          <label className={formStyles.label} htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className={formStyles.input}
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            value={username}
            onChange={(e) => setUserName(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        <div className={formStyles.field}>
          <label className={formStyles.label} htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className={formStyles.input}
            type="password"
            autoComplete={isLogin ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            disabled={loading}
          />
        </div>

        {error && <Notice>{error}</Notice>}

        <Button variant="primary" size="lg" type="submit" disabled={loading}>
          {loading
            ? isLogin
              ? "Logging in…"
              : "Creating account…"
            : isLogin
              ? "Log in"
              : "Create account"}
        </Button>
      </form>

      <p className={pageStyles.lead}>
        {isLogin ? "New to GraphMind? " : "Already have an account? "}
        <Link to={isLogin ? "/register" : "/login"}>
          {isLogin ? "Create an account" : "Log in"}
        </Link>
      </p>
    </main>
  );
}

export default AuthFormComponent;
