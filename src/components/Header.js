import React from "react";
import { Link, useLocation } from "react-router-dom";
import linkedinIcon from "../assets/images/linkedinrect.svg";
import githubIcon from "../assets/images/github.svg";
import instagramIcon from "../assets/images/instagramfilled.svg";
import { useTheme } from "../context/ThemeContext";

const Header = () => {
  const location = useLocation();
  const { isDarkMode, toggleMode } = useTheme();

  const isActive = (path) => location.pathname === path;
  const txtColor = isDarkMode ? "text-white" : "text-black";

  return (
    <header className="w-full flex flex-row flex-wrap items-center justify-between mb-6 py-6 px-4 sm:px-8 box-border gap-4 text-left text-base">
      <div className="flex flex-row items-center justify-start space-x-3 min-w-0">
        <Link
          to="/"
          className={` ${
            location.pathname === "/" ? "text-light" : txtColor
          } flex text-2xl sm:text-3xl font-bold no-underline`}
        >
          jeffreychen.me
        </Link>

        <button
          className={`w-6 h-6 items-center justify-center rounded-full transition-all ${
            isDarkMode ? "bg-light text-black" : "bg-light text-white"
          } font-bold hover:scale-110 focus:outline-none border-0 cursor-pointer`}
          aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
          onClick={toggleMode}
        >
          <span className="hover:scale-110 center-align">
            {" "}
            {isDarkMode ? "D" : "L"}
          </span>
        </button>
      </div>
      <div className="flex flex-row items-center justify-start flex-wrap gap-4 sm:gap-8 text-center">
        {/* About Link */}
        <div className="flex flex-col items-center justify-start pt-2">
          <Link
            to="/about"
            className={`relative leading-[21px] inline-block cursor-pointer text-xl text-light ${
              isActive("/about")
                ? "font-bold underline decoration-3"
                : "no-underline"
            }`}
          >
            About
          </Link>
        </div>

        {/* Projects Link */}
        <div className="flex flex-col items-center justify-start pt-2">
          <Link
            to="/projects"
            className={`relative leading-[21px] inline-block cursor-pointer text-xl text-light ${
              isActive("/projects")
                ? "font-bold underline decoration-3"
                : "no-underline"
            }`}
          >
            Projects
          </Link>
        </div>

        {/* Admin Link */}
        <div className="flex flex-col items-center justify-start pt-2">
          <Link
            to="/admin"
            className={`relative leading-[21px] inline-block cursor-pointer text-xl text-light text-xs font-bold ${
              isActive("/admin")
                ? "font-bold underline decoration-3"
                : "no-underline"
            }`}
            title="Admin Panel"
          >
            ⚙️
          </Link>
        </div>

        {/* Social Media Icons */}
        <div className="flex flex-row items-center gap-2">
          <a href="https://www.linkedin.com/in/jeffrey-chen-537155173/">
            <img
            className="h-5 w-5"
            loading="lazy"
            alt="LinkedIn"
            src={linkedinIcon}
            />
          </a>
          <a href="https://github.com/pewapplepie">
            <img
            className="h-5 w-5"
            loading="lazy"
            alt="GitHub"
            src={githubIcon}
            />
          </a>
          <a href="https://www.instagram.com/mortyismaltipoo?utm_source=qr">
            <img
            className="h-5 w-5"
            loading="lazy"
            alt="Instagram"
            src={instagramIcon}
            />
          </a>
        </div>
      </div>
    </header>
  );
};

export default Header;
