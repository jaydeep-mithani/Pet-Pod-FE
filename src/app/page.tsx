"use client";

import React, { useState, useEffect } from "react";
import {
  Heart,
  Users,
  Shield,
  Sparkles,
  ArrowRight,
  PawPrint,
  Mail,
  Phone,
  ChevronsDown,
} from "lucide-react";

const PetPodLanding = () => {
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Floating pets data
  const floatingPets = [
    { emoji: "🐕", delay: 0, x: 10, y: 15 },
    { emoji: "🐱", delay: 0.5, x: 85, y: 25 },
    { emoji: "🐰", delay: 1, x: 20, y: 70 },
    { emoji: "🐦", delay: 1.5, x: 90, y: 65 },
    { emoji: "🐹", delay: 2, x: 60, y: 80 },
    { emoji: "🐢", delay: 2.5, x: 75, y: 15 },
  ];

  const features = [
    {
      icon: Heart,
      title: "Find Your Perfect Match",
      description: "Browse through loving pets waiting for their forever homes",
      color: "from-pink-500 to-rose-500",
    },
    {
      icon: Users,
      title: "Connect with Pet Lovers",
      description:
        "Join a community of caring individuals dedicated to pet welfare",
      color: "from-blue-500 to-cyan-500",
    },
    {
      icon: Shield,
      title: "Safe & Secure",
      description: "Verified profiles and secure messaging for peace of mind",
      color: "from-green-500 to-emerald-500",
    },
    {
      icon: Sparkles,
      title: "Free Platform",
      description: "Completely free adoption platform - no hidden fees ever",
      color: "from-purple-500 to-violet-500",
    },
  ];

  const stats = [
    { number: "1000+", label: "Happy Adoptions" },
    { number: "500+", label: "Active Users" },
    { number: "200+", label: "Rescue Partners" },
    { number: "24/7", label: "Support" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 overflow-x-hidden">
      <style jsx>{`
        @keyframes float {
          0%,
          100% {
            transform: translateY(0px) rotate(0deg);
          }
          50% {
            transform: translateY(-20px) rotate(10deg);
          }
        }

        @keyframes fadeInUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes fadeInScale {
          from {
            opacity: 0;
            transform: scale(0.5);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }

        @keyframes slideInLeft {
          from {
            transform: translateX(-100px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }

        @keyframes bounce {
          0%,
          100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(10px);
          }
        }

        @keyframes arrowMove {
          0%,
          100% {
            transform: translateX(0);
          }
          50% {
            transform: translateX(4px);
          }
        }

        @keyframes gradientMove {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }

        @keyframes spin {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes pulse {
          0%,
          100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.05);
          }
        }

        .floating-pet {
          animation: float 4s ease-in-out infinite;
        }

        .fade-in-up {
          animation: fadeInUp 0.8s ease-out forwards;
        }

        .fade-in-scale {
          animation: fadeInScale 0.8s ease-out 0.2s forwards;
          opacity: 0;
        }

        .slide-in-nav {
          animation: slideInLeft 0.6s ease-out forwards;
        }

        .bounce-scroll {
          animation: bounce 2s infinite;
        }

        .arrow-move {
          animation: arrowMove 1.5s infinite;
        }

        .gradient-text {
          background: linear-gradient(-45deg, #4f46e5, #7c3aed, #ec4899);
          background-size: 400% 400%;
          animation: gradientMove 3s ease infinite;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
        }

        .hover-lift:hover {
          transform: translateY(-2px) scale(1.05);
          transition: all 0.3s ease;
        }

        .hover-float:hover {
          transform: translateY(-5px) scale(1.02);
          transition: all 0.3s ease;
        }

        .hover-spin:hover {
          animation: spin 0.6s ease-in-out;
        }

        .hover-scale:hover {
          transform: scale(1.1);
          transition: all 0.3s ease;
        }

        .hover-rotate:hover {
          transform: scale(1.1) rotate(5deg);
          transition: all 0.3s ease;
        }

        .stagger-1 {
          animation-delay: 0.1s;
        }
        .stagger-2 {
          animation-delay: 0.2s;
        }
        .stagger-3 {
          animation-delay: 0.3s;
        }
        .stagger-4 {
          animation-delay: 0.4s;
        }
        .stagger-5 {
          animation-delay: 0.5s;
        }
        .stagger-6 {
          animation-delay: 0.6s;
        }

        .delay-400 {
          animation-delay: 0.4s;
        }
        .delay-600 {
          animation-delay: 0.6s;
        }

        .menu-slide-in {
          animation: fadeInUp 0.3s ease-out forwards;
          opacity: 0;
        }

        .menu-slide-out {
          animation: fadeInUp 0.3s ease-out reverse;
        }
      `}</style>

      {/* Floating Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {floatingPets.map((pet, index) => (
          <div
            key={index}
            className="floating-pet absolute text-4xl opacity-10"
            style={{
              left: `${pet.x}%`,
              top: `${pet.y}%`,
              animationDelay: `${pet.delay}s`,
            }}
          >
            {pet.emoji}
          </div>
        ))}
      </div>

      {/* Navigation */}

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="fade-in-up">
            <h1 className="fade-in-scale text-4xl md:text-6xl lg:text-7xl font-bold text-gray-900 mb-6">
              Find Your
              <span className="gradient-text block">Perfect Companion</span>
            </h1>

            <p className="fade-in-up delay-400 text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
              Connect loving pets with caring families. Every furry, feathered,
              or scaled friend deserves a forever home filled with love and
              happiness.
            </p>

            <div className="fade-in-up delay-600 flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button className="hover-lift bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 flex items-center space-x-2 group">
                <span>Browse Pets</span>
                <div className="arrow-move">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </button>

              <button className="hover-lift border-2 border-indigo-600 text-indigo-600 px-8 py-4 rounded-full text-lg font-semibold hover:bg-indigo-600 hover:text-white transition-all duration-300">
                Post a Pet
              </button>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="bounce-scroll absolute bottom-8 left-1/2 transform -translate-x-1/2">
          <ChevronsDown className="w-10 h-10 text-black/30" />
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div
                key={index}
                className={`fade-in-up stagger-${
                  index + 1
                } text-center opacity-0`}
              >
                <div className="hover-scale text-3xl md:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  {stat.number}
                </div>
                <div className="text-gray-600 mt-2">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="fade-in-up text-center mb-16 opacity-0">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
              Why Choose Pet Pod?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We&#39;re building the most trusted and loving community for pet
              adoption
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className={`fade-in-up stagger-${
                  index + 1
                } hover-float bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300 opacity-0`}
              >
                <div
                  className={`hover-spin w-12 h-12 rounded-lg bg-gradient-to-r ${feature.color} flex items-center justify-center mb-6`}
                >
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">
                  {feature.title}
                </h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-50 to-purple-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="fade-in-up text-center mb-16 opacity-0">
            <h2 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4">
              How Pet Pod Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Simple steps to find your perfect pet companion
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Browse",
                description: "Explore pets looking for homes in your area",
                icon: "🔍",
              },
              {
                step: "2",
                title: "Connect",
                description:
                  "Message pet owners and learn about your potential companion",
                icon: "💬",
              },
              {
                step: "3",
                title: "Adopt",
                description:
                  "Meet in person and welcome your new family member",
                icon: "🏠",
              },
            ].map((item, index) => (
              <div
                key={index}
                className={`fade-in-up stagger-${
                  (index + 1) * 2
                } text-center opacity-0`}
              >
                <div className="hover-rotate w-20 h-20 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mb-6 mx-auto">
                  {item.step}
                </div>
                <div className="text-4xl mb-4">{item.icon}</div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-black/20"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <div className="fade-in-up opacity-0">
            <h2 className="text-3xl md:text-5xl font-bold mb-6">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl mb-8 max-w-2xl mx-auto opacity-90">
              Join thousands of pet lovers making tails wag and hearts happy.
              Start your adoption journey today!
            </p>
            <button className="hover-lift bg-white text-indigo-600 px-8 py-4 rounded-full text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300 inline-flex items-center space-x-2">
              <span>Get Started Now</span>
              <Heart className="w-5 h-5 text-pink-500" />
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-2 mb-6">
                <PawPrint className="h-8 w-8 text-indigo-400" />
                <span className="text-2xl font-bold">Pet Pod</span>
              </div>
              <p className="text-gray-400 mb-6 max-w-md">
                Connecting loving pets with caring families. Every pet deserves
                a forever home filled with love and happiness.
              </p>
              <p className="text-sm text-gray-500">
                Platform in early development. New features coming based on your
                feedback!
              </p>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Browse Pets
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Post a Pet
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    How It Works
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    About Us
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-lg font-semibold mb-4">Contact</h4>
              <ul className="space-y-2 text-gray-400">
                <li className="flex items-center space-x-2">
                  <Mail className="w-4 h-4" />
                  <span>hello@petpod.com</span>
                </li>
                <li className="flex items-center space-x-2">
                  <Phone className="w-4 h-4" />
                  <span>+1 (555) 123-4567</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Pet Pod. Made with ❤️ for pets and their humans.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PetPodLanding;
