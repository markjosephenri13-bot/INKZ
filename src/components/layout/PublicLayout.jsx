import React from 'react'
import { Link } from 'react-router-dom'

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-black text-gray-100 flex flex-col">
      <main className="flex-1">{children}</main>

      <footer className="bg-neutral-900 border-t border-neutral-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-purple-600 to-pink-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">I</span>
                </div>
                <span className="text-xl font-bold">Inkzomia Connect</span>
              </div>
              <p className="text-gray-400 max-w-md">
                Your premier destination for professional tattoo artistry. Book appointments, preview designs, and connect with talented artists.
              </p>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Quick Links</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <Link to="/" className="hover:text-white transition">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/artists" className="hover:text-white transition">
                    Artists
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-white transition">
                    Sign Up
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-4">Contact</h3>
              <ul className="space-y-2 text-gray-400">
                <li>Email: info@inkzomia.com</li>
                <li>Phone: +63 123 456 7890</li>
                <li>Location: Manila, Philippines</li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; {new Date().getFullYear()} Inkzomia Connect. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
