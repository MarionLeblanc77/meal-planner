import { Outlet } from "react-router-dom";
import Header from "../Header/Header";

function PrivateLayout() {
  return (
    <>
      <Header />
      <div className="main-content">
        <Outlet />
      </div>
    </>
  );
}

export default PrivateLayout