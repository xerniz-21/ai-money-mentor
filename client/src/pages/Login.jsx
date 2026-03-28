import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import useAuthStore from '../store/authStore';
import api from '../services/api';

const schema = z.object({
  email: z.string().email({ message: "Invalid email address" }),
  password: z.string().min(6, { message: "Password must be at least 6 characters" }),
});

const Login = () => {
  const navigate = useNavigate();
  const { login: storeLogin } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);

  const { register, handleSubmit, formState: { errors } } = useForm({
    resolver: zodResolver(schema)
  });

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      const response = await api.post('/api/auth/login', data);
      storeLogin(response.user, response.token);
      toast.success('Welcome back!');
      if (response.user.isProfileComplete) {
        navigate('/dashboard');
      } else {
        navigate('/onboarding');
      }
    } catch (err) {
      toast.error(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-surface-950 overflow-hidden">
      {/* Left side art */}
      <div className="hidden lg:flex flex-1 flex-col justify-center items-center relative overflow-hidden bg-gradient-to-br from-surface-950 via-surface-900 to-accent/20">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30"></div>
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1 }}
          className="z-10 text-center"
        >
          <div className="w-24 h-24 mx-auto bg-gradient-to-tr from-primary-600 to-primary-300 rounded-2xl flex items-center justify-center mb-8 shadow-[0_0_50px_rgba(245,197,24,0.3)] animate-pulseRing">
            <span className="text-5xl">💹</span>
          </div>
          <h1 className="font-display font-extrabold text-5xl mb-4 tracking-tight">AI Money Mentor</h1>
          <p className="text-xl text-white/70 font-light max-w-md mx-auto">Your AI-Powered financial command center for 2030 and beyond.</p>
        </motion.div>

        <div className="z-10 mt-16 flex gap-4">
          {[{i: '🔥', t: 'FIRE Planning'}, {i: '🧾', t: 'Tax Saving'}, {i: '🔬', t: 'Portfolio X-Ray'}].map((pill, idx) => (
            <motion.div 
              key={idx}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.5 + idx * 0.1, type: "spring" }}
              className="bg-surface-800/80 backdrop-blur border border-white/10 px-4 py-2 rounded-full flex items-center gap-2"
            >
              <span>{pill.i}</span>
              <span className="font-medium text-sm">{pill.t}</span>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Right side form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-surface-950">
        <motion.div 
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="w-full max-w-md relative"
        >
          {/* Top Yellow border glow */}
          <div className="absolute -top-[1px] left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary-500 to-transparent shadow-[0_0_15px_rgba(245,197,24,0.5)]"></div>
          
          <div className="glass-card p-10 mt-2">
            <h2 className="font-display text-3xl font-bold mb-2">Welcome Back</h2>
            <p className="text-white/60 mb-8">Enter your credentials to access your vault.</p>

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Email Address</label>
                <input 
                  type="email" 
                  {...register("email")}
                  className="input-field"
                  placeholder="you@example.com"
                />
                {errors.email && <p className="text-red-400 text-sm mt-1">{errors.email.message}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">Password</label>
                <input 
                  type="password" 
                  {...register("password")}
                  className="input-field"
                  placeholder="••••••••"
                />
                {errors.password && <p className="text-red-400 text-sm mt-1">{errors.password.message}</p>}
              </div>

              <button 
                type="submit" 
                disabled={isLoading}
                className="w-full btn-primary mt-4 flex items-center justify-center"
              >
                {isLoading ? (
                  <svg className="animate-spin h-5 w-5 text-surface-900" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : (
                  'Sign In to Dashboard'
                )}
              </button>
            </form>

            <p className="mt-8 text-center text-sm text-white/50">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
                Initialize Vault
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
