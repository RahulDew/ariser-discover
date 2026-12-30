import React from "react";
import { Link } from "@tanstack/react-router";
import { FaGithub } from "react-icons/fa";

interface FooterProps {
  className?: string;
}

const Footer: React.FC<FooterProps> = ({ className = "mt-auto" }) => {
  return (
    <footer className={`w-full border-t border-theme-border/30 bg-theme-bg/40 backdrop-blur-sm py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] px-4 md:px-12 ${className}`}>
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-1.5 text-xs md:text-sm text-theme-text opacity-75 font-medium select-none">
        <span>Crafted and passioned by</span>
        <a
          href="https://github.com/RahulDew"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 font-bold text-theme-accent hover:text-theme-accent-hover transition duration-200"
        >
          <span>Rahul Dewangan</span>
          <FaGithub className="text-xs md:text-sm" />
        </a>
        <span className="text-theme-text/30 mx-1">&bull;</span>
        <Link
          to="/help"
          className="font-bold text-theme-text hover:text-theme-accent transition underline decoration-theme-accent/30 hover:decoration-theme-accent decoration-2 underline-offset-4"
        >
          Help
        </Link>
        <span className="text-theme-text/30 mx-1">&bull;</span>
        <Link
          to="/get-started"
          className="font-bold text-theme-text hover:text-theme-accent transition underline decoration-theme-accent/30 hover:decoration-theme-accent decoration-2 underline-offset-4"
        >
          Tour
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
