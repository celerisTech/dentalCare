'use client'

import React, { useState, useEffect } from 'react';
import { Star, Award, Calendar, Phone } from 'lucide-react';

const Doctors = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState(null);

  const doctors = [
    {
      name: 'Dr. Sarah Johnson',
      specialty: 'Cosmetic Dentistry',
      experience: '15 Years',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/5327580/pexels-photo-5327580.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Specializing in smile makeovers and advanced cosmetic procedures',
      credentials: ['DDS', 'MSc Cosmetic Dentistry']
    },
    {
      name: 'Dr. Michael Chen',
      specialty: 'Orthodontics',
      experience: '12 Years',
      rating: 4.8,
      image: 'https://images.pexels.com/photos/6812460/pexels-photo-6812460.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Expert in Invisalign and traditional orthodontic treatments',
      credentials: ['DDS', 'MSc Orthodontics']
    },
    {
      name: 'Dr. Emily Rodriguez',
      specialty: 'Oral Surgery',
      experience: '18 Years',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/5327921/pexels-photo-5327921.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Specializing in dental implants and complex oral surgeries',
      credentials: ['DDS', 'MSc Oral Surgery']
    },
    {
      name: 'Dr. James Wilson',
      specialty: 'Pediatric Dentistry',
      experience: '10 Years',
      rating: 4.7,
      image: 'https://images.pexels.com/photos/6749778/pexels-photo-6749778.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Dedicated to providing gentle dental care for children',
      credentials: ['DDS', 'Certificate Pediatric Dentistry']
    },
    {
      name: 'Dr. Lisa Thompson',
      specialty: 'Periodontics',
      experience: '14 Years',
      rating: 4.8,
      image: 'https://images.pexels.com/photos/5327656/pexels-photo-5327656.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Expert in gum disease treatment and dental implants',
      credentials: ['DDS', 'MSc Periodontics']
    },
    {
      name: 'Dr. David Kumar',
      specialty: 'Endodontics',
      experience: '16 Years',
      rating: 4.9,
      image: 'https://images.pexels.com/photos/6749836/pexels-photo-6749836.jpeg?auto=compress&cs=tinysrgb&w=400',
      bio: 'Specializing in root canal therapy and pain management',
      credentials: ['DDS', 'MSc Endodontics']
    }
  ];

  // Auto-slide functionality
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % Math.max(1, doctors.length - 2));
    }, 4000);

    return () => clearInterval(interval);
  }, [doctors.length]);

  const visibleDoctors = doctors.slice(currentIndex, currentIndex + 3);

  return (
    <section id="doctors" className="py-20 bg-gradient-to-br from-gray-50 to-blue-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Meet Our <span className="text-blue-600">Expert Doctors</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Our team of highly qualified dental professionals is dedicated to providing 
            you with the highest quality care using the latest techniques and technology.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
          {visibleDoctors.map((doctor, index) => (
            <div
              key={currentIndex + index}
              className={`group relative bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden transform ${
                hoveredIndex === index ? 'scale-105 z-10' : hoveredIndex !== null ? 'scale-95 blur-sm' : ''
              }`}
              onMouseEnter={() => setHoveredIndex(index)}
              onMouseLeave={() => setHoveredIndex(null)}
            >
              {/* Doctor Image */}
              <div className="relative h-80 overflow-hidden">
                <img
                  src={doctor.image}
                  alt={doctor.name}
                  className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
                
                {/* Quick Contact Overlay */}
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  <div className="flex space-x-2">
                    <button className="bg-blue-600 text-white p-2 rounded-full hover:bg-blue-700 transition-colors">
                      <Calendar className="w-4 h-4" />
                    </button>
                    <button className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 transition-colors">
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Rating Badge */}
                <div className="absolute top-4 left-4">
                  <div className="bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full flex items-center space-x-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold text-gray-900">{doctor.rating}</span>
                  </div>
                </div>

                {/* Experience Badge */}
                <div className="absolute bottom-4 left-4">
                  <div className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                    {doctor.experience}
                  </div>
                </div>
              </div>

              {/* Doctor Info */}
              <div className="p-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                  {doctor.name}
                </h3>
                
                <div className="flex items-center space-x-2 mb-3">
                  <Award className="w-5 h-5 text-blue-600" />
                  <span className="text-blue-600 font-semibold">{doctor.specialty}</span>
                </div>
                
                <p className="text-gray-600 mb-4 leading-relaxed">
                  {doctor.bio}
                </p>

                {/* Credentials */}
                <div className="flex flex-wrap gap-2 mb-4">
                  {doctor.credentials.map((credential, credIndex) => (
                    <span
                      key={credIndex}
                      className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium"
                    >
                      {credential}
                    </span>
                  ))}
                </div>

                {/* Action Buttons */}
                <div className="flex space-x-3">
                  <button className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 rounded-full font-semibold hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300">
                    Book Appointment
                  </button>
                  <button className="px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-full hover:border-blue-600 hover:text-blue-600 transition-all duration-300">
                    View Profile
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Dots */}
        <div className="flex justify-center space-x-3">
          {Array.from({ length: Math.max(1, doctors.length - 2) }).map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentIndex(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentIndex ? 'bg-blue-600 scale-125' : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default Doctors;