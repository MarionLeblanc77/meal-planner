import { NavLink } from "react-router-dom";
import './Header.css'
import { useAuth } from "../../hooks/useAuth";

export default function Header() {
  const auth = useAuth();
  
  return (
    <div className="header">
      <NavLink
        to="/"
        className={({ isActive }) =>
          isActive ? "active" : ""
        }
      >
        Home
      </NavLink>
      <NavLink
        to="/recipes/add"
        className={({ isActive }) =>
          isActive ? "active" : ""
        }
      >
        Add a recipe
      </NavLink>
      <NavLink
        to="/ingredients"
        className={({ isActive }) =>
          isActive ? "active" : ""
        }
      >
        Ingredients list
      </NavLink>
      <NavLink
        to="/categories"
        className={({ isActive }) =>
          isActive ? "active" : ""
        }
      >
        Categories list
      </NavLink>
      <button onClick={() => auth.logOut()} className="btn-submit">
          logout
      </button>
    </div>
  );
}
