import { LoginForm } from "@public/components/login-form";
import { applyAuthResponse } from "@shared/lib/session";
import { useNavigate } from "react-router-dom";
import { loginAdmin } from "../api";

export function AdminLoginPage() {
  const navigate = useNavigate();

  return (
    <LoginForm
      portal="admin"
      onAuthenticate={async (values) => {
        const tokens = await loginAdmin(values);
        await applyAuthResponse(tokens);
        navigate("/", { replace: true });
      }}
    />
  );
}
