import type { FC } from "react";
import type { ReactNode } from "react";
import {LuMenu} from "react-icons/lu";
import NetworkSwitcher from "./NetworkSwitcher";
interface AppBarProps {
  children?: ReactNode;
}
export const AppBar: FC<AppBarProps> = ({ children }) => {
  const menu = [
    {
      name: "Home",
      link: "#home",
    },
    {
      name: "Tool",
      link: "#tool",
    },
    {
      name: "Features",
      link: "#features",
    },
    {
      name: "Price",
      link: "#price",
    },
    {
      name: "FAQ",
      link: "#faq",
    },
  ]
  return (
    <div>
      <header id="navbar-sticky" className="navbar">
      <div className="container">
        <nav>
          <a href="/" className="logo">
            <img src="assets/images/logo1.png"
            className="h-10" alt="logo"/>
          </a>
          <div className="ms-auto flex items-center px-2.5 lg:hidden">
            <button className="hs-collapse-toggle
             bg-default-100/5 
             inline-flex 
             h-9 w-12 
             items-center 
             justify-center
             rounded-md border border-white/20"
             type="button"
             data-hs-collapse = "#mobileMenu"
             data-hs-type = "collapse"
            >
              <i data-lucide = "menu" className="stroke-white">
                <LuMenu/>
              </i>
            </button>
          </div>
          <div
            className="hs-collapse
             mx-auto 
             mt-2 hidden 
             grow basis-full 
             items-center 
             justify-center 
             transition-all 
             duration-300 
             lg:mt-0 
             lg:flex 
             lg:basis-auto"
            id="mobileMenu"
          >
            <ul id="navbar-navlist" 
            className="navbar-nav">
              {
                menu.map((list,index)=> (
                  <li className="nav-item" key={index}>
                    <a href={list.link} className="nav-link">{list.name}</a>

                  </li>
                ))
              }
            </ul>
          </div>
          <NetworkSwitcher/>
        </nav>
      </div>
      </header>
      {children}
    </div>
  )
}