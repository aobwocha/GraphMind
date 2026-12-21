import { Navbar } from "../../../shared/components/NavbarComponent";
import AuthFormComponent from "../components/AuthFormComponent";

function LoginPage() {
  return (
    <>
      <Navbar />
      <AuthFormComponent method="login" route="/api/auth/login" />
    </>
  );
}

export default LoginPage;
