"use client"

import React from 'react';
import { Play, Shield, Award, Clock } from 'lucide-react';

const Hero = () => {
  return (
    <section id="home" className="relative h-screen flex items-center justify-center overflow-hidden">
      
      <div className="absolute inset-0 z-0 bg-[url('/Hero.png')]">
  <div className="absolute inset-0 bg-blue-900/70"></div>
</div>

      {/* Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-5xl md:text-7xl font-bold mb-6 leading-tight">
            Your Perfect
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-teal-400">
              Smile Starts Here
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-8 text-blue-100 leading-relaxed">
            Experience world-class dental care with our team of expert dentists. 
            We combine cutting-edge technology with compassionate care to give you the smile you deserve.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <button className="group bg-gradient-to-r from-blue-500 to-blue-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-xl hover:from-blue-600 hover:to-blue-700 transform hover:scale-105 transition-all duration-300">
              <span className="flex items-center space-x-2">
                <span>Schedule Consultation</span>
                <Play className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </span>
            </button>
            
            <button className="border-2 border-white text-white px-8 py-4 rounded-full text-lg font-semibold hover:bg-white hover:text-blue-600 transition-all duration-300 transform hover:scale-105">
              Learn More
            </button>
          </div>

          {/* Features */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16">
            <div className="flex items-center justify-center space-x-3 text-blue-100">
              <Shield className="w-8 h-8 text-teal-400" />
              <div className="text-left">
                <h3 className="font-semibold text-lg">Safe & Sterile</h3>
                <p className="text-sm">Advanced sterilization protocols</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3 text-blue-100">
              <Award className="w-8 h-8 text-teal-400" />
              <div className="text-left">
                <h3 className="font-semibold text-lg">Award Winning</h3>
                <p className="text-sm">Recognized excellence in dental care</p>
              </div>
            </div>
            
            <div className="flex items-center justify-center space-x-3 text-blue-100">
              <Clock className="w-8 h-8 text-teal-400" />
              <div className="text-left">
                <h3 className="font-semibold text-lg">24/7 Emergency</h3>
                <p className="text-sm">Available when you need us most</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-10">
        <div className="w-6 h-10 border-2 border-white rounded-full flex justify-center">
          <div className="w-1 h-3 bg-white rounded-full mt-2 animate-bounce"></div>
        </div>
      </div>
    </section>
  );
};

export default Hero;