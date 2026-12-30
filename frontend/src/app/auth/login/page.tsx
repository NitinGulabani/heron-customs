
import { LoginForm } from "@/components/form/auth";
import { images } from "@/assets/media";
import { Header } from "@/layouts/auth";

const Login: React.FC = () => {
  return (
    <div className="flex flex-col gap-4 w-11/12 max-w-lg">
      <div className="flex items-center gap-3">
        <img src={images.logo.main} alt="" className="size-10" />
        <span className="text-lg font-semibold">Heron Customs</span>
      </div>
      <Header
        title="Sign In"
        description="Sign in to prepare and check import declarations."
      />
      {/* Login Form  */}
      <LoginForm />
    </div>
  );
};

export default Login;
