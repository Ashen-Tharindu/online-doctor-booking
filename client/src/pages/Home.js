// client/src/pages/Home.js
import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Search, Calendar, Shield } from 'lucide-react';

const Home = () => {
  const { isAuthenticated, user } = useAuth();

  const getDashboardLink = () => {
    if (!isAuthenticated) return '/login';

    switch (user?.role) {
      case 'patient':
        return '/patient/dashboard';
      case 'doctor':
        return '/doctor/dashboard';
      case 'admin':
        return '/admin/dashboard';
      default:
        return '/';
    }
  };

  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-20">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Book trusted doctors online — fast & easy
          </h1>
          <p className="mb-6 text-lg max-w-2xl mx-auto">
            Search specialists, view real-time availability, and schedule appointments in minutes.
          </p>

          <div className="flex justify-center gap-4">
            <Link
              to="/doctors"
              className="bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold shadow hover:shadow-md transition"
            >
              Find Doctors
            </Link>

            <Link
              to={getDashboardLink()}
              className="border border-white px-6 py-3 rounded-lg hover:bg-white/10 transition"
            >
              My Dashboard
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <Search size={36} className="mx-auto text-blue-600" />
            <h3 className="text-xl font-semibold mt-4">Search & Book</h3>
            <p className="text-gray-600 mt-2">Find doctors by specialization, location or hospital.</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow text-center">
            <Calendar size={36} className="mx-auto text-blue-600" />
            <h3 className="text-xl font-semibold mt-4">Real-time Availability</h3>
            <p className="text-gray-600 mt-2">See available slots and pick a convenient time.</p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow text-center">
            <Shield size={36} className="mx-auto text-blue-600" />
            <h3 className="text-xl font-semibold mt-4">Secure Payments</h3>
            <p className="text-gray-600 mt-2">Pay securely — Stripe demo integration available.</p>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-12">
        <div className="max-w-6xl mx-auto px-4">
          <h2 className="text-2xl font-bold mb-6">How it works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-semibold">1. Search</h4>
              <p className="text-gray-600 mt-2">Search doctors by specialization and location.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-semibold">2. Book</h4>
              <p className="text-gray-600 mt-2">Choose a date & time, add symptoms, and confirm booking.</p>
            </div>
            <div className="bg-white p-6 rounded-lg shadow">
              <h4 className="font-semibold">3. Consult</h4>
              <p className="text-gray-600 mt-2">Visit clinic or join online consultation at scheduled time.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
