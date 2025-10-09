import React from 'react';
import { Smile, Shield, Star, Zap, Heart } from 'lucide-react';

const Services = () => {
  const services = [
    {
      icon: Smile,
      title: 'Cosmetic Dentistry',
      description: 'Transform your smile with our advanced cosmetic treatments including teeth whitening, veneers, and smile makeovers.',
      image: 'https://images.pexels.com/photos/6812462/pexels-photo-6812462.jpeg?auto=compress&cs=tinysrgb&w=600',
      color: 'from-blue-500 to-blue-600'
    },
    {
      icon: Shield,
      title: 'Preventive Care',
      description: 'Regular cleanings, examinations, and preventive treatments to maintain optimal oral health and prevent dental issues.',
      image: 'https://images.pexels.com/photos/3845747/pexels-photo-3845747.jpeg',
      color: 'from-teal-500 to-teal-600'
    },
    {
      icon: Star,
      title: 'Orthodontics',
      description: 'Straighten your teeth with traditional braces or modern Invisalign clear aligners for a perfect smile.',
      image: 'https://images.pexels.com/photos/6812495/pexels-photo-6812495.jpeg?auto=compress&cs=tinysrgb&w=600',
      color: 'from-purple-500 to-purple-600'
    },
    {
      icon: Zap,
      title: 'Dental Implants',
      description: 'Replace missing teeth with permanent, natural-looking implants that function just like your real teeth.',
      image: 'https://images.pexels.com/photos/6812508/pexels-photo-6812508.jpeg?auto=compress&cs=tinysrgb&w=600',
      color: 'from-orange-500 to-orange-600'
    },
    {
      icon: Heart,
      title: 'Emergency Care',
      description: '24/7 emergency dental services for urgent dental issues, ensuring you get immediate care when you need it most.',
      image: 'https://images.pexels.com/photos/6812513/pexels-photo-6812513.jpeg?auto=compress&cs=tinysrgb&w=600',
      color: 'from-red-500 to-red-600'
    }
  ];

  return (
    <section id="services" className="py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Our <span className="text-blue-600">Services</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            Comprehensive dental care services designed to meet all your oral health needs 
            with the latest technology and techniques.
          </p>
        </div>

        <div className="space-y-20">
          {services.map((service, index) => (
            <div key={index} className={`flex flex-col lg:flex-row items-center gap-12 ${
              index % 2 === 1 ? 'lg:flex-row-reverse' : ''
            }`}>
              {/* Image Side */}
              <div className="lg:w-1/2">
                <div className="relative group">
                  <div className="absolute -inset-4 bg-gradient-to-r opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl blur-xl"></div>
                  <div className="relative rounded-2xl overflow-hidden shadow-2xl">
                    <img
                      src={service.image}
                      alt={service.title}
                      className="w-full h-80 object-cover transform group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent"></div>
                  </div>
                </div>
              </div>

              {/* Content Side */}
              <div className="lg:w-1/2 space-y-6">
                <div className={`inline-flex p-4 rounded-xl bg-gradient-to-r ${service.color}`}>
                  <service.icon className="w-8 h-8 text-white" />
                </div>
                
                <h3 className="text-3xl md:text-4xl font-bold text-gray-900">
                  {service.title}
                </h3>
                
                <p className="text-lg text-gray-600 leading-relaxed">
                  {service.description}
                </p>

                <div className="flex flex-wrap gap-4">
                  <button className={`bg-gradient-to-r ${service.color} text-white px-6 py-3 rounded-full font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300`}>
                    Learn More
                  </button>
                  <button className="border-2 border-gray-300 text-gray-700 px-6 py-3 rounded-full font-semibold hover:border-blue-600 hover:text-blue-600 transition-all duration-300">
                    Book Consultation
                  </button>
                </div>

                {/* Additional Features */}
                <div className="flex items-center space-x-6 pt-4 text-sm text-gray-500">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Insurance Accepted</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Free Consultation</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Advanced Technology</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Services;