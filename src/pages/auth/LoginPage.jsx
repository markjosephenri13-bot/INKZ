import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '@hooks/auth/useAuth'
import { useAuthContext } from '@context/AuthContext'
import { Eye, EyeOff, LogIn, ArrowLeft } from 'lucide-react'
import toast from 'react-hot-toast'
import { ROUTES, ROLES } from '@utils/constants'
import supabase from '@services/supabase'
import { signInWithGoogle } from '@services/supabase/auth.service'

export default function LoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { login } = useAuth()
  const { isAuthenticated, role, loading: authLoading } = useAuthContext()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [oauthLoading, setOauthLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [errors, setErrors] = useState({})

  const navigateBySessionRole = React.useCallback((session) => {
    const sessionRole = session?.user?.user_metadata?.role
    if (sessionRole === ROLES.MANAGER) {
      navigate(ROUTES.ADMIN, { replace: true })
      return
    }
    navigate(ROUTES.DASHBOARD, { replace: true })
  }, [navigate])

  useEffect(() => {
    const search = new URLSearchParams(location.search)
    const code = search.get('code')
    const hash = window.location.hash || ''
    const hashParams = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash)
    const hasHashToken = hash.includes('access_token=')
    const callbackError =
      search.get('error_description') ||
      hashParams.get('error_description') ||
      search.get('error') ||
      hashParams.get('error')

    let cancelled = false

    if (callbackError) {
      const decoded = decodeURIComponent(callbackError).replace(/\+/g, ' ')
      toast.error(decoded || 'Google sign-in callback failed.')
      navigate(ROUTES.LOGIN, { replace: true })
      return () => {
        cancelled = true
      }
    }

    if (!code && !hasHashToken) return () => {
      cancelled = true
    }

    setOauthLoading(true)

    const waitForSession = async () => {
      // Supabase client auto-exchanges callback tokens (detectSessionInUrl: true).
      // We only poll for the resulting session to avoid double exchange failures.
      for (let i = 0; i < 12; i += 1) {
        const { data, error } = await supabase.auth.getSession()
        if (error) throw error
        if (data?.session) return data.session
        await new Promise((resolve) => setTimeout(resolve, 250))
      }
      return null
    }

    waitForSession()
      .then((stableSession) => {
        if (cancelled) return
        if (!stableSession) {
          toast.error('Google sign-in did not complete. Please try again.')
          navigate(ROUTES.LOGIN, { replace: true })
          return
        }
        navigateBySessionRole(stableSession)
      })
      .catch((err) => {
        if (!cancelled) {
          toast.error(err?.message || 'Google sign-in callback failed.')
          navigate(ROUTES.LOGIN, { replace: true })
        }
      })
      .finally(() => {
        if (!cancelled) setOauthLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [location.search, location.hash, navigateBySessionRole, navigate])

  const handleGoogleSignIn = async () => {
    setGoogleLoading(true)
    try {
      await signInWithGoogle({ redirectTo: `${window.location.origin}${ROUTES.LOGIN}` })
    } catch (error) {
      toast.error(error?.message || 'Google sign-in failed. Please try again.')
      setGoogleLoading(false)
    }
  }

  useEffect(() => {
    if (authLoading || !isAuthenticated) return
    if (role === ROLES.MANAGER) {
      navigate(ROUTES.ADMIN, { replace: true })
      return
    }
    navigate(ROUTES.DASHBOARD, { replace: true })
  }, [authLoading, isAuthenticated, role, navigate])

  if (oauthLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-black to-neutral-900 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="mx-auto h-8 w-8 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-sm uppercase tracking-[0.18em] text-gray-400">
            Finalizing Google sign-in...
          </p>
        </div>
      </div>
    )
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}

    if (!formData.email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid'
    }

    if (!formData.password) {
      newErrors.password = 'Password is required'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      await login({
        email: formData.email,
        password: formData.password,
      })
      // Navigation is handled by the login function
    } catch (error) {
      console.error('Login error:', error)
      // Error toast is handled by the login function
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-neutral-900 via-black to-neutral-900 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Pattern */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(212, 175, 55, 0.03) 2px, rgba(212, 175, 55, 0.03) 4px)',
        }}
      ></div>

      <div className="relative w-full max-w-md">
        {/* Back to Home */}
        <button
          onClick={() => navigate('/')}
          className="inline-flex items-center text-gray-400 hover:text-yellow-600 transition mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          BACK TO HOME
        </button>

        {/* Login Card */}
        <div className="bg-neutral-900 border border-neutral-800 p-8">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-neutral-800 border border-yellow-600 flex items-center justify-center mx-auto mb-4">
              <span className="text-yellow-600 font-bold text-2xl">I</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-100 mb-2">WELCOME BACK</h1>
            <p className="text-gray-400">Sign in to your Inkzomia account</p>
          </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wide">
                Email Address
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className={`w-full px-4 py-3 bg-black border ${
                  errors.email ? 'border-red-500' : 'border-neutral-700'
                } text-gray-100 focus:border-yellow-600 focus:outline-none transition placeholder-gray-600`}
                placeholder="you@example.com"
              />
              {errors.email && (
                <p className="mt-1 text-sm text-red-500">{errors.email}</p>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-bold text-gray-300 mb-2 uppercase tracking-wide">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 bg-black border ${
                    errors.password ? 'border-red-500' : 'border-neutral-700'
                  } text-gray-100 focus:border-yellow-600 focus:outline-none transition pr-12 placeholder-gray-600`}
                  placeholder="Enter your password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-yellow-600 transition"
                >
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
              {errors.password && (
                <p className="mt-1 text-sm text-red-500">{errors.password}</p>
              )}
            </div>

            {/* Forgot Password Link */}
            <div className="text-right">
              <Link
                to="/forgot-password"
                className="text-sm text-yellow-600 hover:text-yellow-500 font-medium"
              >
                Forgot password?
              </Link>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-yellow-600 text-black py-3 font-bold hover:bg-yellow-500 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center uppercase tracking-wide"
            >
              {loading ? (
                <div className="w-6 h-6 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <LogIn className="w-5 h-5 mr-2" />
                  Sign In
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={loading || googleLoading || oauthLoading}
              className="w-full bg-black border border-neutral-700 text-gray-100 py-3 font-bold hover:border-yellow-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center uppercase tracking-wide"
            >
              {googleLoading ? (
                <div className="w-6 h-6 border-2 border-gray-200 border-t-transparent rounded-full animate-spin"></div>
              ) : (
                'Continue with Google'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-neutral-800"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-neutral-900 text-gray-500 uppercase tracking-wide">
                Don't have an account?
              </span>
            </div>
          </div>

          {/* Sign Up Link */}
          <div className="text-center">
            <Link
              to="/signup"
              className="text-yellow-600 hover:text-yellow-500 font-bold uppercase tracking-wide"
            >
              Create a free account
            </Link>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-center text-gray-500 text-sm mt-6">
          By signing in, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  )
}
