'use client'

import Image from "next/image";
import Hero from "./components/Hero";
import About from "./components/About";
import Services from "./components/Services";
import Doctors from "./components/Doctors";
import Reviews from "./components/Reviews";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import Header from "./components/Header";
import BookAppointment from "./components/BookAppointment";
import DoctorDashboard from "./components/doctorDashboard";
import { useState } from "react";
import HeroImage from "../../public/Hero.png";


export default function Home() {
  const [showAppointmentModal, setShowAppointmentModal] = useState(false);
  return (
    <div className="min-h-screen bg-white hero-bg">
      <Header onBookAppointment={() => setShowAppointmentModal(true)} />
      
      <Hero />
      <About />
      <Services />
      <Doctors />
      <Gallery />
      <Reviews />
      <Contact />
      <DoctorDashboard/>
      <Footer />
    </div>
  );
}

