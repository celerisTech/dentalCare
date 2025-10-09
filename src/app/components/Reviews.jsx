'use client'

import React, { useState, useEffect } from 'react';
import { Star, Quote } from 'lucide-react';

const Reviews = () => {
  const [currentReview, setCurrentReview] = useState(0);

  const reviews = [
    {
      name: 'Sarah Mitchell',
      rating: 5,
      text: 'Absolutely amazing experience! Dr. Johnson transformed my smile completely. The staff is incredibly professional and the technology they use is state-of-the-art. I couldn\'t be happier with the results.',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=150',
      procedure: 'Smile Makeover'
    },
    {
      name: 'Michael Chen',
      rating: 5,
      text: 'The best dental experience I\'ve ever had. The team made me feel comfortable throughout the entire process. My dental implants look and feel completely natural. Highly recommend!',
      avatar: 'https://images.pexels.com/photos/1222271/pexels-photo-1222271.jpeg?auto=compress&cs=tinysrgb&w=150',
      procedure: 'Dental Implants'
    },
    {
      name: 'Emily Rodriguez',
      rating: 5,
      text: 'Outstanding service from start to finish. Dr. Wilson was excellent with my children, making their first dental visit a positive experience. The clinic is modern and very clean.',
      avatar: 'https://images.pexels.com/photos/415829/pexels-photo-415829.jpeg?auto=compress&cs=tinysrgb&w=150',
      procedure: 'Pediatric Care'
    },
    {
      name: 'James Thompson',
      rating: 5,
      text: 'I was terrified of dental procedures, but the team here made me feel at ease. The Invisalign treatment exceeded my expectations. My teeth are perfectly straight now!',
      avatar: 'https://images.pexels.com/photos/1043471/pexels-photo-1043471.jpeg?auto=compress&cs=tinysrgb&w=150',
      procedure: 'Orthodontics'
    },
    {
      name: 'Lisa Kumar',
      rating: 5,
      text: 'Professional, caring, and incredibly skilled. The emergency care I received was prompt and effective. They truly go above and beyond for their patients.',
      avatar: 'https://images.pexels.com/photos/1239291/pexels-photo-1239291.jpeg?auto=compress&cs=tinysrgb&w=150',
      procedure: 'Emergency Care'
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentReview((prev) => (prev + 1) % reviews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [reviews.length]);

  return (
    <section id="reviews" className="py-20 bg-gradient-to-br from-blue-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            What Our <span className="text-blue-600">Patients Say</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Don't just take our word for it. Here's what our satisfied patients 
            have to say about their experience with DentalCare.
          </p>
        </div>

        {/* Featured Review */}
        <div className="max-w-4xl mx-auto mb-16">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12 relative">
            <Quote className="absolute top-6 left-6 w-12 h-12 text-blue-200" />
            
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-6 h-6 ${
                      i < reviews[currentReview].rating
                        ? 'text-yellow-500 fill-yellow-500'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              
              <blockquote className="text-xl md:text-2xl text-gray-700 leading-relaxed mb-8 italic">
                "{reviews[currentReview].text}"
              </blockquote>

              <div className="flex items-center justify-center space-x-4">
                <img
                  src={reviews[currentReview].avatar}
                  alt={reviews[currentReview].name}
                  className="w-16 h-16 rounded-full object-cover border-4 border-blue-100"
                />
                <div className="text-left">
                  <h4 className="text-xl font-bold text-gray-900">
                    {reviews[currentReview].name}
                  </h4>
                  <p className="text-blue-600 font-medium">
                    {reviews[currentReview].procedure}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Review Navigation */}
        <div className="flex justify-center space-x-3 mb-12">
          {reviews.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentReview(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentReview
                  ? 'bg-blue-600 scale-125'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
            />
          ))}
        </div>

        {/* Review Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl font-bold text-blue-600 mb-2">4.9</div>
            <div className="flex justify-center mb-2">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-yellow-500 fill-yellow-500" />
              ))}
            </div>
            <p className="text-gray-600">Average Rating</p>
          </div>

          <div className="text-center bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl font-bold text-blue-600 mb-2">1,500+</div>
            <p className="text-gray-600 font-medium">Happy Patients</p>
          </div>

          <div className="text-center bg-white p-8 rounded-xl shadow-lg">
            <div className="text-4xl font-bold text-blue-600 mb-2">98%</div>
            <p className="text-gray-600 font-medium">Satisfaction Rate</p>
          </div>
        </div>

        {/* CTA */}
        <div className="text-center mt-16">
          <button className="bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:from-blue-700 hover:to-blue-800 transform hover:scale-105 transition-all duration-300">
            Read More Reviews
          </button>
        </div>
      </div>
    </section>
  );
};

export default Reviews;