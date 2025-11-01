/**
 * Ghost Dial - Home Page
 * Created by: Soumya Suman Kar
 */

'use client';

import { Suspense } from 'react';
import dynamic from 'next/dynamic';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { 
  QrCode, 
  Phone, 
  Shield, 
  Zap, 
  CheckCircle, 
  ArrowRight,
  Star
} from 'lucide-react';

// Dynamically import 3D component (client-side only)
const Hero3D = dynamic(() => import('@/components/Hero3D'), {
  ssr: false,
  loading: () => <div className="absolute inset-0 z-0 bg-gradient-to-b from-blue-900/20 to-purple-900/20" />
});

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      <Navbar />

      {/* Hero Section with 3D Car */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* 3D Canvas Background */}
        <Hero3D />

        {/* Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-5xl md:text-7xl font-bold mb-6">
              Contact Vehicle Owners
              <span className="block gradient-text mt-2">Anonymously</span>
            </h1>
            
            <p className="text-xl md:text-2xl text-gray-300 mb-8 max-w-3xl mx-auto">
              Scan a QR code, make a call. No phone numbers revealed. 
              Privacy-first solution for parking conflicts.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Link href="/auth/register" className="btn-primary text-lg px-8 py-3">
                Get Your QR Code
                <ArrowRight className="inline ml-2 h-5 w-5" />
              </Link>
              <Link href="/#how-it-works" className="btn-outline text-lg px-8 py-3">
                Learn More
              </Link>
            </div>

            {/* Trust Indicators */}
            <div className="mt-12 flex flex-wrap justify-center gap-8 text-sm text-gray-400">
              <div className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-green-500" />
                <span>100% Private</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-yellow-500" />
                <span>Instant Connection</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 text-blue-500" />
                <span>Easy Setup</span>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce">
          <div className="w-6 h-10 rounded-full border-2 border-white/30 flex items-start justify-center p-2">
            <div className="w-1 h-3 bg-white/50 rounded-full" />
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              Why Choose <span className="gradient-text">Ghost Dial</span>?
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              The most secure and convenient way to handle parking situations
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="glass p-8 rounded-2xl hover:scale-105 transition-transform duration-300"
              >
                <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-2xl font-semibold mb-3">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-900/50">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-4">
              How It <span className="gradient-text">Works</span>
            </h2>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Simple, secure, and effective in 3 easy steps
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-12">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                className="text-center relative"
              >
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 text-2xl font-bold">
                  {index + 1}
                </div>
                <h3 className="text-2xl font-semibold mb-3">{step.title}</h3>
                <p className="text-gray-400">{step.description}</p>
                
                {index < steps.length - 1 && (
                  <div className="hidden md:block absolute top-8 left-full w-full h-0.5 bg-gradient-to-r from-blue-500/50 to-transparent -translate-x-1/2" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-dark p-12 rounded-3xl"
          >
            <h2 className="text-4xl md:text-5xl font-bold mb-6">
              Ready to Get Started?
            </h2>
            <p className="text-xl text-gray-400 mb-8">
              Join thousands of users who trust Ghost Dial for secure, anonymous vehicle communication
            </p>
            <Link href="/auth/register" className="btn-primary text-lg px-10 py-4">
              Create Your Free QR Code
              <ArrowRight className="inline ml-2 h-5 w-5" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div className="col-span-2">
              <h3 className="text-2xl font-bold gradient-text mb-4">Ghost Dial</h3>
              <p className="text-gray-400 mb-4">
                Anonymous vehicle contact system. Privacy-first, secure, and easy to use.
              </p>
              <p className="text-sm text-gray-500">
                Created by Soumya Suman Kar
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/#features" className="hover:text-white transition-colors">Features</Link></li>
                <li><Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
                <li><Link href="/auth/login" className="hover:text-white transition-colors">Login</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-gray-400">
                <li><Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link></li>
                <li><Link href="/terms" className="hover:text-white transition-colors">Terms of Service</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-white/10 pt-8 text-center text-gray-400">
            <p>&copy; 2025 Ghost Dial. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: <Shield className="h-6 w-6 text-blue-500" />,
    title: 'Complete Privacy',
    description: 'Your phone number stays hidden. Both parties remain anonymous during the entire interaction.',
  },
  {
    icon: <QrCode className="h-6 w-6 text-purple-500" />,
    title: 'Easy QR Codes',
    description: 'Generate, customize, and download your unique QR code in seconds. Print it and stick on your windshield.',
  },
  {
    icon: <Phone className="h-6 w-6 text-green-500" />,
    title: 'Instant Calling',
    description: 'Scan a QR code and connect immediately through our proxy system. No app downloads required.',
  },
  {
    icon: <Zap className="h-6 w-6 text-yellow-500" />,
    title: 'Real-time Alerts',
    description: 'Get instant SMS notifications when someone scans your QR code or initiates a call.',
  },
  {
    icon: <CheckCircle className="h-6 w-6 text-blue-500" />,
    title: 'Call History',
    description: 'Track all scan activities and call attempts in your personal dashboard with detailed analytics.',
  },
  {
    icon: <Star className="h-6 w-6 text-purple-500" />,
    title: 'Premium Features',
    description: 'Upgrade for custom QR designs, lifetime access, and advanced analytics for your vehicles.',
  },
];

const steps = [
  {
    title: 'Register & Generate',
    description: 'Create an account, add your vehicle details, and generate your unique QR code instantly.',
  },
  {
    title: 'Print & Display',
    description: 'Download and print your QR code. Place it on your vehicle\'s windshield or dashboard.',
  },
  {
    title: 'Connect Anonymously',
    description: 'When someone scans your code, they can call you instantly without seeing your real number.',
  },
];
