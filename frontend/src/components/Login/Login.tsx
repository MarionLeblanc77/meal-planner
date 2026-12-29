import { type ChangeEvent } from "react";

interface LoginProps {
  input: {
    email: string,
    password: string,
  }
  setInput: React.Dispatch<React.SetStateAction<{
    email: string;
    password: string;
  }>>
  isRememberMe: boolean;
  setIsRememberMe: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function Login({
  input,
  setInput,
  isRememberMe,
  setIsRememberMe,
}: LoginProps) {

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const getBackendEndpoint = (): string => {
    if (typeof window !== "undefined" && window.APP_CONFIG) {
      return window.APP_CONFIG.BACKEND_ENDPOINT;
    }
    return "http://localhost:8000";
  };

  return (
    <div className="login">
      <label htmlFor="user-email">Email:</label>
      <input
          type="email"
          autoComplete="email"
          id="user-email"
          name="email"
          placeholder="Your account email address"
          aria-describedby="user-email"
          aria-invalid="false"
          onChange={handleInput}
          value={input.email}
          required
        />
      <label htmlFor="password">Password:</label>
      <input
          type="password"
          autoComplete="current-password"
          id="password"
          name="password"
          placeholder="Your password"
          aria-describedby="user-password"
          aria-invalid="false"
          onChange={handleInput}
          value={input.password}
          required
        />
      <a
        className="password-recovery"
        href={`${getBackendEndpoint()}/reset-password`}
      >
        Forgot your password ?
      </a>
      <div className="remember-me">
        <input
          type="checkbox"
          name="RememberMe"
          checked={isRememberMe}
          onChange={() => setIsRememberMe(!isRememberMe)}
        />
        <label htmlFor="RememberMe">Stay connected</label>
      </div>
    </div>
  );
}
