import type { FC } from "react";
import type { ReactNode } from "react";
import { LuMenu } from "react-icons/lu";
import NetworkSwitcher from "../network/NetworkSwitcher";
import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import './style.css'

interface AppBarProps {
  children?: ReactNode;
}

export const AppBar: FC<AppBarProps> = ({ children }) => {
  // Example state for tracking login and username
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [username, setUsername] = useState<string | null>(null);

  useEffect(() => {
    // You could check the user's login state from localStorage, session, or an API
    const user = localStorage.getItem("user"); // Example using localStorage
    if (user) {
      setIsLoggedIn(true);
      setUsername(user); // Set username if logged in
    }
  }, []);

  const menu = [
    {
      name: "Home",
      link: "/home",
    },
    {
      name: "Marketplace",
      link: "/product"
    },
    {
      name: "Mint",
      link: "/mint",
    },
    {
      name: "Category",
      link: "/category",
    },
  ];

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUsername(null);
    localStorage.removeItem("user"); // Remove the user from localStorage on logout
  };

  return (
    <div>
      <header id="navbar-sticky" className="navbar">
        <div className="container">
          <nav className="flex justify-between items-center">
            <a href="/" className="logo">
              <img src="assets/images/logo1.png" className="h-10" alt="logo" />
            </a>
            <div className="ms-auto flex items-center px-2.5 lg:hidden">
              <button className="hs-collapse-toggle bg-default-100/5 inline-flex h-9 w-12 items-center justify-center rounded-md border border-white/20"
                type="button"
                data-hs-collapse="#mobileMenu"
                data-hs-type="collapse">
                <i data-lucide="menu" className="stroke-white">
                  <LuMenu />
                </i>
              </button>
            </div>
            <div className="hs-collapse mx-auto mt-2 hidden grow basis-full items-center justify-center transition-all duration-300 lg:mt-0 lg:flex lg:basis-auto"
              id="mobileMenu">
              <ul id="navbar-navlist" className="navbar-nav">
                {menu.map((list, index) => (
                  <li className="nav-item" key={index}>
                    <NavLink
                      to={list.link}
                      className={({ isActive }) =>
                        `nav-link${isActive ? " active" : ""}`
                      }
                    >
                      {list.name}
                    </NavLink>
                  </li>
                ))}
              </ul>

            </div>
            <NetworkSwitcher />
            {/* Conditionally render the Login button or username */}
            {!isLoggedIn ? (
              <div className="ml-4">
                <a href="/login" className="btn-login">Login</a>
              </div>
            ) : (
              <div className="ml-4">
                <button className="btn-username" onClick={handleLogout}>
                  {username} (Logout)
                </button>
              </div>
            )}
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
};
