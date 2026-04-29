import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Menu, X, Calendar, Image, Sparkles, Shield, Clock, Star } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const galleryImages = [
    { id: 1, alt: 'Traditional Dragon Tattoo', artist: 'John Doe' },
    { id: 2, alt: 'Minimalist Flower Design', artist: 'Jane Smith' },
    { id: 3, alt: 'Geometric Sleeve', artist: 'Mike Johnson' },
    { id: 4, alt: 'Realistic Portrait', artist: 'Sarah Lee' },
    { id: 5, alt: 'Japanese Koi Fish', artist: 'John Doe' },
    { id: 6, alt: 'Watercolor Phoenix', artist: 'Jane Smith' },
  ]

  const features = [
    {
      icon: <Calendar className="w-8 h-8" />,
      title: 'EASY BOOKING',
      description: 'Schedule appointments online with your preferred artist in just a few clicks.',
    },
    {
      icon: <Image className="w-8 h-8" />,
      title: 'TATTOO PREVIEW',
      description: 'Visualize how your tattoo will look on your skin before committing.',
    },
    {
      icon: <Sparkles className="w-8 h-8" />,
      title: 'CUSTOM QUOTES',
      description: 'Get personalized pricing based on your unique design requirements.',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'SECURE PAYMENTS',
      description: 'Pay deposits safely through GCash or Dragonpay integration.',
    },
    {
      icon: <Clock className="w-8 h-8" />,
      title: 'SMS REMINDERS',
      description: 'Never miss an appointment with automated 24-hour reminders.',
    },
    {
      icon: <Star className="w-8 h-8" />,
      title: 'EXPERT ARTISTS',
      description: 'Work with talented professionals specializing in various tattoo styles.',
    },
  ]

  return (
    <div className="bg-black text-gray-100">
      {/* Navigation */}
      <nav className="bg-neutral-900 border-b border-neutral-800 sticky top-0 z-50">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <button onClick={() => navigate('/')} className="flex items-center space-x-2">
              <div className="w-10 h-10 bg-neutral-800 border border-yellow-600 flex items-center justify-center">
                <span className="text-yellow-600 font-bold text-xl">I</span>
              </div>
              <span className="text-xl font-bold text-gray-100">INKZOMIA CONNECT</span>
            </button>

            <div className="hidden md:flex items-center space-x-8">
              <button onClick={() => navigate('/')} className="text-gray-300 hover:text-yellow-600 transition font-medium">
                HOME
              </button>
              <button onClick={() => navigate('/artists')} className="text-gray-300 hover:text-yellow-600 transition font-medium">
                ARTISTS
              </button>
              <button onClick={() => navigate('/login')} className="text-gray-300 hover:text-yellow-600 transition font-medium">
                LOGIN
              </button>
              <button
                onClick={() => navigate('/signup')}
                className="bg-yellow-600 text-black px-6 py-2 font-bold hover:bg-yellow-500 transition"
              >
                GET STARTED
              </button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-neutral-800"
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 text-gray-300" />
              ) : (
                <Menu className="w-6 h-6 text-gray-300" />
              )}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-neutral-800 bg-neutral-900">
            <div className="px-4 py-4 space-y-3">
              <button
                onClick={() => {
                  navigate('/')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-gray-300 hover:text-yellow-600 transition py-2"
              >
                HOME
              </button>
              <button
                onClick={() => {
                  navigate('/artists')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-gray-300 hover:text-yellow-600 transition py-2"
              >
                ARTISTS
              </button>
              <button
                onClick={() => {
                  navigate('/login')
                  setMobileMenuOpen(false)
                }}
                className="block w-full text-left text-gray-300 hover:text-yellow-600 transition py-2"
              >
                LOGIN
              </button>
              <button
                onClick={() => {
                  navigate('/signup')
                  setMobileMenuOpen(false)
                }}
                className="block w-full bg-yellow-600 text-black px-6 py-2 font-bold hover:bg-yellow-500 transition text-center"
              >
                GET STARTED
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-neutral-900 via-black to-neutral-900"></div>
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(212, 175, 55, 0.03) 2px, rgba(212, 175, 55, 0.03) 4px)',
          }}
        ></div>

        <div className="relative w-full px-4 sm:px-6 lg:px-8 py-24 md:py-32">
          <div className="text-center max-w-5xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 leading-tight text-gray-100">
              YOUR JOURNEY TO
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-200">
                PERFECT INK STARTS HERE
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Book appointments, preview designs on your skin, and connect with professional tattoo artists at Inkzomia Studio.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/signup')}
                className="bg-yellow-600 text-black px-8 py-4 font-bold text-lg hover:bg-yellow-500 transition transform hover:scale-105 inline-block"
              >
                GET STARTED FREE
              </button>
              <button
                onClick={() => navigate('/artists')}
                className="bg-transparent border-2 border-yellow-600 text-yellow-600 px-8 py-4 font-bold text-lg hover:bg-yellow-600 hover:text-black transition inline-block"
              >
                BROWSE ARTISTS
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-neutral-900">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-100 mb-4">
              WHY CHOOSE INKZOMIA CONNECT?
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Experience the future of tattoo booking with our innovative platform.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-black border border-neutral-800 p-8 hover:border-yellow-600 transition"
              >
                <div className="text-yellow-600 mb-4">{feature.icon}</div>
                <h3 className="text-xl font-bold text-gray-100 mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery Section */}
      <section className="py-20 bg-black">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-100 mb-4">
              FEATURED WORK
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Explore stunning tattoo designs created by our talented artists.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-7xl mx-auto">
            {galleryImages.map((image) => (
              <div
                key={image.id}
                className="group relative overflow-hidden bg-gradient-to-br from-neutral-800 to-neutral-900 aspect-square cursor-pointer"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-900 via-neutral-800 to-neutral-900 flex items-center justify-center">
                  <div className="text-center text-gray-300">
                    <Image className="w-12 h-12 mx-auto mb-3 opacity-40" />
                    <p className="text-sm font-medium">{image.alt}</p>
                    <p className="text-xs opacity-60 mt-2">by {image.artist}</p>
                  </div>
                </div>

                <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-50 transition flex items-center justify-center">
                  <div className="text-yellow-400 opacity-0 group-hover:opacity-100 transition text-center p-4">
                    <p className="font-semibold text-lg mb-1">{image.alt}</p>
                    <p className="text-sm">by {image.artist}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-neutral-900">
        <div className="w-full px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-100 mb-6">
              Ready to Get Your Perfect Tattoo?
            </h2>
            <p className="text-xl text-gray-400 mb-8">
              Join thousands of satisfied clients who've found their perfect artist on Inkzomia Connect.
            </p>
            <button
              onClick={() => navigate('/signup')}
              className="bg-yellow-600 text-black px-12 py-4 font-bold text-lg hover:bg-yellow-500 transition transform hover:scale-105"
            >
              START YOUR JOURNEY TODAY
            </button>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-br from-purple-900 to-pink-900 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-5xl font-bold mb-6">
            Ready to Get Started?
          </h2>
          <p className="text-xl text-purple-100 mb-8">
            Join hundreds of satisfied clients who have found their perfect tattoo artist through Inkzomia Connect.
          </p>
          <button
            onClick={() => navigate('/signup')}
            className="bg-white text-purple-900 px-10 py-4 rounded-lg font-semibold text-lg hover:shadow-2xl hover:scale-105 transition transform"
          >
            Create Your Free Account
          </button>
        </div>
      </section>
    </div>
  )
}
