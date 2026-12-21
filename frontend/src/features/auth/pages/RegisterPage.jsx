import { Navbar } from "../../../shared/components/NavbarComponent";
import AuthFormComponent from "../components/AuthFormComponent";

function RegisterPage() {
  return (
    <>
      <Navbar />
      <AuthFormComponent method="register" route="/api/auth/register" />
    </>
  );
}

export default RegisterPage;
