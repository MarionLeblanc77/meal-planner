import { NavLink } from "react-router-dom";
import './Header.css'
import { useAuth } from "../../hooks/useAuth";
import { MdLogout } from "react-icons/md";

export default function Header() {
  const auth = useAuth();
  
  return (
    <div className="header">
      <div className="header_main">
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
      </div>      
      <button className="button_naked button_icon" onClick={() => auth.logOut()}>
          <MdLogout size={"1.3rem"} />
          logout
      </button>
    </div>
  );
}
