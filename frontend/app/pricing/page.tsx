/**
 * Pricing Page
 * Created by: Soumya Suman Kar
 */

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Zap, Crown, Infinity } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-hot-toast';
import Navbar from '@/components/Navbar';
import { useAuthStore } from '@/lib/store';
import { api } from '@/lib/api';

const plans = [
  {
    name: 'Free',
    price: 0,
    planType: 'FREE',
    icon: Zap,
    color: 'gray',
    popular: false,
    features: [
      { text: '1 QR Code', included: true },
      { text: 'Basic Analytics', included: true },
      { text: '7 Day Call History', included: true },
      { text: 'Email Support', included: true },
      { text: 'Custom QR Design', included: false },
      { text: 'Priority Support', included: false },
      { text: 'Advanced Analytics', included: false },
    ],
  },
  {
    name: 'Basic',
    price: 9.99,
    planType: 'BASIC',
    icon: Zap,
    color: 'blue',
    popular: false,
    features: [
      { text: '3 QR Codes', included: true },
      { text: 'Advanced Analytics', included: true },
      { text: '30 Day Call History', included: true },
      { text: 'Email Support', included: true },
      { text: 'SMS Notifications', included: true },
      { text: 'Custom QR Design', included: false },
      { text: 'Priority Support', included: false },
    ],
  },
  {
    name: 'Premium',
    price: 19.99,
    planType: 'PREMIUM',
    icon: Crown,
    color: 'purple',
    popular: true,
    features: [
      { text: 'Unlimited QR Codes', included: true },
      { text: 'Advanced Analytics', included: true },
      { text: '1 Year Call History', included: true },
      { text: 'Priority Email Support', included: true },
      { text: 'SMS Notifications', included: true },
      { text: 'Custom QR Design', included: true },
      { text: 'Export Data', included: true },
    ],
  },
  {
    name: 'Lifetime',
    price: 49.99,
    planType: 'LIFETIME',
    icon: Infinity,
    color: 'gold',
    popular: false,
    oneTime: true,
    features: [
      { text: 'Unlimited QR Codes', included: true },
      { text: 'Advanced Analytics', included: true },
      { text: 'Lifetime Call History', included: true },
      { text: 'VIP Support', included: true },
      { text: 'SMS Notifications', included: true },
      { text: 'Custom QR Design', included: true },
      { text: 'Export Data', included: true },
      { text: 'Early Feature Access', included: true },
    ],
  },
];

export default function PricingPage() {
  const router = useRouter();
  const { isAuthenticated } = useAuthStore();
  const [loading, setLoading] = useState<string | null>(null);

  const handleSelectPlan = async (planType: string) => {
    if (!isAuthenticated) {
      toast.error('Please login to subscribe');
      router.push('/auth/login');
      return;
    }

    if (planType === 'FREE') {
      toast.success('You are already on the free plan!');
      router.push('/dashboard');
      return;
    }

    setLoading(planType);

    try {
      const response = await api.payments.createSession({ planType });
      const { url } = response.data.data;
      
      // Redirect to Stripe checkout
      window.location.href = url;
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to create checkout session');
      setLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-950 via-gray-900 to-gray-950">
      <Navbar />

      <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-16"
          >
            <h1 className="text-5xl md:text-6xl font-bold mb-4">
              Choose Your <span className="gradient-text">Plan</span>
            </h1>
            <p className="text-xl text-gray-400 max-w-2xl mx-auto">
              Start with our free plan and upgrade as you grow. All plans include anonymous calling.
            </p>
          </motion.div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {plans.map((plan, index) => (
              <PricingCard
                key={plan.planType}
                plan={plan}
                index={index}
                onSelect={handleSelectPlan}
                loading={loading === plan.planType}
              />
            ))}
          </div>

          {/* FAQ Section */}
          <div className="max-w-3xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-3xl font-bold mb-4">Frequently Asked Questions</h2>
            </motion.div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <FAQItem key={index} question={faq.question} answer={faq.answer} />
              ))}
            </div>
          </div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-16 text-center glass-dark rounded-2xl p-12"
          >
            <h2 className="text-3xl font-bold mb-4">Still Have Questions?</h2>
            <p className="text-gray-400 mb-6">
              Contact our support team for personalized assistance
            </p>
            <button className="btn-primary">
              Contact Support
            </button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

function PricingCard({ plan, index, onSelect, loading }: any) {
  const Icon = plan.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      className={`relative glass-dark rounded-2xl p-8 ${
        plan.popular ? 'ring-2 ring-purple-500 scale-105' : ''
      }`}
    >
      {plan.popular && (
        <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
          <span className="bg-gradient-to-r from-purple-600 to-blue-600 text-white px-4 py-1 rounded-full text-sm font-semibold">
            Most Popular
          </span>
        </div>
      )}

      <div className="text-center mb-6">
        <div className="inline-block p-3 bg-gradient-to-r from-blue-500/20 to-purple-500/20 rounded-xl mb-4">
          <Icon className={`h-8 w-8 text-${plan.color}-500`} />
        </div>
        <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
        <div className="mb-4">
          <span className="text-4xl font-bold">${plan.price}</span>
          {plan.price > 0 && (
            <span className="text-gray-400 ml-2">
              {plan.oneTime ? 'one-time' : '/month'}
            </span>
          )}
        </div>
      </div>

      <ul className="space-y-3 mb-8">
        {plan.features.map((feature: any, i: number) => (
          <li key={i} className="flex items-start gap-3">
            {feature.included ? (
              <Check className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" />
            ) : (
              <X className="h-5 w-5 text-gray-600 flex-shrink-0 mt-0.5" />
            )}
            <span className={feature.included ? 'text-gray-300' : 'text-gray-600'}>
              {feature.text}
            </span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => onSelect(plan.planType)}
        disabled={loading}
        className={`w-full py-3 rounded-lg font-semibold transition-all ${
          plan.popular
            ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
            : 'bg-gray-700 hover:bg-gray-600'
        } disabled:opacity-50 disabled:cursor-not-allowed`}
      >
        {loading ? 'Processing...' : plan.price === 0 ? 'Get Started' : 'Subscribe Now'}
      </button>
    </motion.div>
  );
}

function FAQItem({ question, answer }: any) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      className="glass-dark rounded-xl overflow-hidden"
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-white/5 transition-colors"
      >
        <span className="font-semibold">{question}</span>
        <span className="text-2xl">{isOpen ? '−' : '+'}</span>
      </button>
      {isOpen && (
        <div className="px-6 pb-4 text-gray-400">
          {answer}
        </div>
      )}
    </motion.div>
  );
}

const faqs = [
  {
    question: 'How does the anonymous calling work?',
    answer: 'We use Twilio\'s proxy service to mask both phone numbers. When someone calls through your QR code, neither party sees the other\'s real number.',
  },
  {
    question: 'Can I upgrade or downgrade my plan?',
    answer: 'Yes! You can upgrade or downgrade at any time. Changes take effect immediately, and we\'ll prorate your billing.',
  },
  {
    question: 'What happens to my data if I cancel?',
    answer: 'Your QR codes will be deactivated, but your data remains accessible for 30 days. After that, it\'s permanently deleted.',
  },
  {
    question: 'Is my phone number secure?',
    answer: 'Absolutely. We encrypt all phone numbers using AES-256 encryption and never share them with third parties.',
  },
  {
    question: 'Can I get a refund?',
    answer: 'We offer a 30-day money-back guarantee for all paid plans. Contact support for a hassle-free refund.',
  },
  {
    question: 'Do QR codes expire?',
    answer: 'Free QR codes last 1 year. Paid plans have longer durations, and Lifetime plans never expire.',
  },
];
