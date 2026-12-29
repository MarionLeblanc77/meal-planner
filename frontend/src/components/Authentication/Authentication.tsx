import { useState, type SubmitEvent } from "react";
import Login from "../Login/Login";
import Register from "../Register/Register";
import { useAuth } from "../../hooks/useAuth";
import './Authentication.css'

function Authentication() {
  const [isRememberMe, setIsRememberMe] = useState<boolean>(false);
  const [input, setInput] = useState({
    email: "",
    password: "",
  });

  const loginContent = (
    <Login
      input={input}
      setInput={setInput}
      isRememberMe={isRememberMe}
      setIsRememberMe={setIsRememberMe}
    />
  );
  const registerContent = (
    <Register
      input={input}
      setInput={setInput}
      isRememberMe={isRememberMe}
      setIsRememberMe={setIsRememberMe}
    />
  );

  const auth = useAuth();

  const handleSubmitLogin = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (input.email !== "" && input.password !== "") {
      auth.loginAction(input, isRememberMe);
      return;
    }
    alert("pleae provide valid inputs");
  };

  const handleSubmitRegister = (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (input.email !== "" && input.password !== "") {
      auth.registerAction(input, isRememberMe)
      return;
    }
    alert("please provide valid inputs");  
  };

  const tabs = [
    {
      id: 1,
      title: "Login",
      content: {
        fields: loginContent,
        buttonLabel: "Connection",
      },
      action: handleSubmitLogin,
      rememberMe: { setIsRememberMe, isRememberMe },
    },
    {
      id: 2,
      title: "Register",
      content: {
        fields: registerContent,
        buttonLabel: "Register",
      },
      action: handleSubmitRegister,
      rememberMe: { setIsRememberMe, isRememberMe },
    },
  ];
  const [activeTab, setActiveTab] = useState<number>(tabs[0].id);

  const handleTabClick = (tabId: number) => {
    setActiveTab(tabId);
  };

  return (
    <div className="home">
      <div className="tabs-container">
        <div className="tabs-header">
          {tabs.map((tab) => (
            <button
              key={`tab-header-${tab.id}`}
              role="tab"
              type="button"
              tabIndex={0}
              aria-controls={`tabpanel-${tab.id}`}
              className={`tab-header ${activeTab !== tab.id ? "inactive" : ""}`}
              onClick={() => handleTabClick(tab.id)}
            >
              {tab.title}
            </button>
          ))}
        </div>
        <div className="tabs-content">
          {tabs.map((tab) => (
            <div
              key={`tab-content-${tab.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${tab.id}`}
              className={`tab-panel ${activeTab === tab.id ? "active" : ""}`}
            >
              <form onSubmit={tab.action}>
                <p className="tab-panel-mandatory-fields">
                  Mandatory fields are followed by a
                  <span aria-label="required"> *</span>
                </p>
                {tab.content.fields}
                <button
                  className="tab-panel-button button-volume"
                  type="submit"
                >
                  {tab.content.buttonLabel}
                </button>
              </form>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Authentication;
