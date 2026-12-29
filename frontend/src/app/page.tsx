import { Navigate } from "react-router-dom";

const HomePage = () => {
  return <Navigate to="/auth/login" replace />;
};

export default HomePage;
