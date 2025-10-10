"use client";

import React, { useState } from "react";
import { Menu, X, Phone, MapPin, Clock } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import useAuthStore from "../store/authStore";

const Header = ({ onBookAppointment }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuthStore();

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
      setIsMenuOpen(false);
    }
  };

  const navigateToSection = (sectionId) => {
    if (pathname !== "/") {
      router.push(`/#${sectionId}`);
      setIsMenuOpen(false);
      return;
    }

    scrollToSection(sectionId);
  };

  const handleLogout = () => {
    useAuthStore.setState({ user: null });
    router.push("/login");
  };

  return (
    <>
      {/* Top Bar */}
      <div className="bg-blue-600 text-white py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center text-sm">
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <Phone className="w-4 h-4" />
              <span>+91 93622 21628</span>
            </div>
            <div className="flex items-center space-x-2">
              <MapPin className="w-4 h-4" />
              <span>
                251, Cutchery St, opp. Police Station, Gobichettipalayam, Tamil
                Nadu 638452
              </span>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Mon-Sat: 9AM-9PM | Sun:Appointments Alone!</span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white shadow-lg sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center gap-2 ">
                <img
                  src="/logo.jpeg"
                  alt="Image next to icon"
                  className="w-12 h-12"
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  Gobi Dental Centre
                </h1>
                <p className="text-sm text-gray-600">
                  Excellence in Dental Care
                </p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button
                onClick={() => navigateToSection("home")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Home
              </button>
              <button
                onClick={() => navigateToSection("about")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                About Us
              </button>
              <button
                onClick={() => navigateToSection("services")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Services
              </button>
              <button
                onClick={() => navigateToSection("doctors")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Doctors
              </button>
              <button
                onClick={() => navigateToSection("gallery")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Gallery
              </button>
              <button
                onClick={() => navigateToSection("reviews")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Reviews
              </button>
              <button
                onClick={() => navigateToSection("contact")}
                className="text-gray-700 hover:text-blue-600 transition-colors font-medium"
              >
                Contact
              </button>

              {user ? (
                <div>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => handleLogout()}
                    className="mx-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold text-center"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300"
                  >
                    Book Appointment
                  </button>
                  <button
                    onClick={() => router.push("/login")}
                    className="mx-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold text-center"
                  >
                    Login
                  </button>
                </div>
              )}
            </nav>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden p-2"
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="md:hidden bg-white border-t py-4">
              <div className="flex flex-col space-y-4">
                <button
                  onClick={() => navigateToSection("home")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Home
                </button>
                <button
                  onClick={() => navigateToSection("about")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  About Us
                </button>
                <button
                  onClick={() => navigateToSection("services")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Services
                </button>
                <button
                  onClick={() => navigateToSection("doctors")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Doctors
                </button>
                <button
                  onClick={() => navigateToSection("gallery")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Gallery
                </button>
                <button
                  onClick={() => navigateToSection("reviews")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Reviews
                </button>
                <button
                  onClick={() => navigateToSection("contact")}
                  className="text-left text-gray-700 hover:text-blue-600 transition-colors font-medium px-4"
                >
                  Contact
                </button>
                {user ? (
                <div>
                  <button
                    onClick={() => router.push("/dashboard")}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300"
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => handleLogout()}
                    className="mx-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold text-center"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <div>
                  <button
                    onClick={() => router.push('/dashboard')}
                    className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300"
                  >
                    Book Appointment
                  </button>
                  <button
                    onClick={() => router.push("/login")}
                    className="mx-4 bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-full font-semibold text-center"
                  >
                    Login
                  </button>
                </div>
              )}
              </div>
            </div>
          )}
        </div>
      </header>
    </>
  );
};

export default Header;
