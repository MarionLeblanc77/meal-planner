import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "./contexts/useAuth";
import { axiosInstance, setAccessToken } from "./utils/axios";

const AuthProvider = ({ children } : { children : React.JSX.Element }) => {
  const [user, setUser] = useState<string | null>(null);
  const navigate = useNavigate();

  const loginAction = async (data: {email: string, password: string}, isRememberMe: boolean) => {
    try {
      const result = await axiosInstance.post(
        'http://localhost:3000/auth/login', 
        data, 
        { headers: { "Content-Type": "application/json" }}
      )
      if (result.data) {
        setAccessToken(result.data.accessToken);
        setUser(result.data.userEmail);
        if (isRememberMe) {
          localStorage.setItem("rememberMe", isRememberMe.toString());
        }
        navigate("/");
        return;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const registerAction = async (data: {email: string, password: string}, isRememberMe: boolean) => {
    try {
      const result = await axiosInstance.post(
        'http://localhost:3000/auth/register', 
        data,
        { headers: { "Content-Type": "application/json" }}
      );
      if (result.data) {
        setAccessToken(result.data.accessToken);
        setUser(result.data.userEmail);
        if (isRememberMe) {
          localStorage.setItem("rememberMe", isRememberMe.toString());
        }
        navigate("/");
        return;
      }
    } catch (err) {
      console.error(err);
    }
  };

  const checkUserAction = async () => {
    const result = await axiosInstance.get("/auth/user_check");
    setUser(result.data.userEmail);
    navigate("/");
  }

  const logOut = () => {
    setAccessToken(null);
    setUser(null);
    localStorage.removeItem("rememberMe");    
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ user, loginAction, registerAction, logOut, checkUserAction }}> 
      { children } 
    </AuthContext.Provider>
  );
};

export default AuthProvider;
