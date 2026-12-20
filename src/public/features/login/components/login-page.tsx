import { LoginForm } from "@public/components/login-form";
import { applyAuthResponse } from "@shared/lib/session";
import { useNavigate } from "react-router-dom";
import { loginOperational } from "../api";

export function LoginPage() {
  const navigate = useNavigate();

  return (
    <LoginForm
      portal="operational"
      onAuthenticate={async (values) => {
        const tokens = await loginOperational(values);
        await applyAuthResponse(tokens);
        navigate("/", { replace: true });
      }}
    />
  );
}
