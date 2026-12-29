"use client";

import { LoginForm } from "@/components/form/auth";
import { Header } from "@/layouts/auth";

const Login: React.FC = () => {
  return (
    <div className="flex flex-col gap-4 w-11/12 max-w-lg">
      <Header
        title="Sign In"
        description="Welcome back! Please sign in with your email and password."
      />
      {/* Login Form  */}
      <LoginForm />
    </div>
  );
};

export default Login;
