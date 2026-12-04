"use client";

import { Menu, PawPrint, X } from "lucide-react";
import { useState } from "react";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="slide-in-nav fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="hover-lift flex items-center space-x-2">
            <PawPrint className="h-8 w-8 text-indigo-600" />
            <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              Pet Pod
            </span>
          </div>

          <div className="hidden md:flex space-x-8">
            {["Home", "Browse Pets", "How It Works", "Contact"].map((item) => (
              <a
                key={item}
                href="#"
                className="text-gray-700 hover:text-indigo-600 transition-all duration-200 hover:-translate-y-0.5"
              >
                {item}
              </a>
            ))}
          </div>

          <button
            className="md:hidden"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="menu-slide-in md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-2 space-y-2">
            {["Home", "Browse Pets", "How It Works", "Contact"].map((item) => (
              <a
                key={item}
                href="#"
                className="block py-2 text-gray-700 hover:text-indigo-600"
              >
                {item}
              </a>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Header;
