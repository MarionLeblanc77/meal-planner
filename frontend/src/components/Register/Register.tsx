import { type ChangeEvent } from "react";

interface RegisterProps {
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

export default function Register({
  input,
  setInput,
  isRememberMe,
  setIsRememberMe,
}: RegisterProps) {

  const handleInput = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.currentTarget;
    setInput((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="register">
      <label htmlFor="user-email">Email:</label>
      <input
          type="email"
          autoComplete="email"
          id="user-email"
          name="email"
          placeholder="Your email address"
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
