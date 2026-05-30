import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, ShieldCheck, Zap, Sparkles, X, CreditCard, Flame } from 'lucide-react';
import { SubscriptionPlan } from '../types';

interface SubscriptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpgradeSuccess: (plan: SubscriptionPlan) => void;
  currentPlan: SubscriptionPlan;
}

export default function SubscriptionModal({
  isOpen,
  onClose,
  onUpgradeSuccess,
  currentPlan,
}: SubscriptionModalProps) {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly' | 'lifetime'>('yearly');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'stripe' | 'paypal'>('stripe');
  const [step, setStep] = useState<'tiers' | 'checkout' | 'success'>('tiers');

  const prices = {
    monthly: { raw: 19.99, formatted: '$19.99', desc: 'billed monthly' },
    yearly: { raw: 9.99, formatted: '$9.99', desc: 'billed annually ($119.88)' },
    lifetime: { raw: 199.99, formatted: '$199.99', desc: 'one-time payment' },
  };

  const proFeatures = [
    { title: 'Unlimited AI Scans', desc: 'No daily limits or queues' },
    { title: 'Ultra HD Reports', desc: 'Advanced sub-clinical dermal scanning & facial harmonic vectors' },
    { title: 'Personalized Transformation Blueprints', desc: '30-day and 90-day progress track roadmaps' },
    { title: 'Full Access to AI Coaches', desc: 'Unlimited chat with all 5 specialized Looks & Lifters' },
    { title: 'Aesthetic Fashion Boards', desc: 'Interactive seasonal lookbook & sizing match recommendations' },
    { title: 'Advanced Skin Diagnostics', desc: 'Pore texture depth and age estimation analysis' },
    { title: 'Export PDF Blueprints', desc: 'Download sleek custom reports for your barber or trainer' },
  ];

  const handleSimulatePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setStep('success');
      setTimeout(() => {
        onUpgradeSuccess('pro');
        onClose();
        // Reset state
        setStep('tiers');
      }, 2500);
    }, 2000);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div id="subscription-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/10 bg-zinc-950 p-6 md:p-10 shadow-2xl shadow-cyan-500/10 text-white"
          >
            <button
              id="sub-modal-close"
              onClick={onClose}
              className="absolute top-6 right-6 p-2 rounded-full border border-white/10 hover:border-white/30 text-zinc-400 hover:text-white transition-all bg-zinc-900"
            >
              <X className="w-5 h-5" />
            </button>

            {step === 'tiers' && (
              <div>
                <div className="text-center mb-8">
                  <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-neon-cyan/30 bg-neon-cyan/10 text-neon-blue text-xs font-semibold tracking-wide uppercase mb-3">
                    <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Unlock Infinite Presets
                  </div>
                  <h2 className="text-3xl md:text-4xl font-display font-medium tracking-tight mb-2">
                    Humansthetics <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue to-neon-purple font-bold">PRO</span>
                  </h2>
                  <p className="text-zinc-400 text-sm md:text-base max-w-lg mx-auto">
                    Engineered for high-agency individuals tracking facial bone framing, bodybuilding, and complete personal upgrades.
                  </p>
                </div>

                {/* Sub toggle */}
                <div className="flex justify-center mb-10">
                  <div className="inline-flex p-1.5 rounded-2xl bg-zinc-900 border border-white/5 shadow-inner">
                    {(['monthly', 'yearly', 'lifetime'] as const).map((cycle) => (
                      <button
                        key={cycle}
                        onClick={() => setBillingCycle(cycle)}
                        className={`px-5 py-2 rounded-xl text-xs md:text-sm font-medium transition-all uppercase tracking-wider ${
                          billingCycle === cycle
                            ? 'bg-gradient-to-r from-neon-blue to-neon-purple text-black shadow-lg font-bold'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {cycle === 'yearly' ? 'Yearly (Save 50%)' : cycle}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  {/* Left list */}
                  <div className="md:col-span-7 space-y-4">
                    <p className="text-xs font-semibold uppercase tracking-widest text-zinc-500 mb-2">PRO Blueprint Deliverables</p>
                    <div className="space-y-3.5">
                      {proFeatures.map((feat, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex-shrink-0 mt-0.5 p-1 rounded-full bg-neon-cyan/15 text-neon-blue">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <h4 className="text-sm font-medium text-white">{feat.title}</h4>
                            <p className="text-xs text-zinc-400 mt-0.5">{feat.desc}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right card pricing */}
                  <div className="md:col-span-5 p-6 md:p-8 rounded-2xl border border-white/10 bg-zinc-900/60 flex flex-col justify-between self-stretch">
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-xs font-medium text-zinc-400 tracking-wider uppercase">Active Plan</span>
                        {billingCycle === 'yearly' && (
                          <span className="px-2.5 py-0.5 rounded-full bg-neon-purple/20 border border-neon-purple/30 text-neon-purple text-[10px] font-bold uppercase tracking-wider">
                            Best Value
                          </span>
                        )}
                      </div>

                      <div className="flex items-baseline gap-1 mb-1">
                        <span className="text-5xl font-display font-medium text-white">{prices[billingCycle].formatted}</span>
                        {billingCycle !== 'lifetime' && <span className="text-sm text-zinc-400">/mo</span>}
                      </div>
                      <p className="text-xs text-zinc-400 capitalize mb-6">{prices[billingCycle].desc}</p>

                      <div className="space-y-3.5 border-t border-white/5 pt-6 mb-8">
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                          <ShieldCheck className="w-4 h-4 text-emerald-400" />
                          <span>Secure bank-grade payments</span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-300">
                          <Flame className="w-4 h-4 text-amber-500" />
                          <span>Cancel immediately anytime</span>
                        </div>
                      </div>
                    </div>

                    <button
                      id="sub-modal-checkout-btn"
                      onClick={() => setStep('checkout')}
                      className="w-full py-4 rounded-xl font-bold text-black bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple hover:opacity-90 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 tracking-wide uppercase text-xs"
                    >
                      <Zap className="w-4 h-4 fill-current" /> Claim Glow-Up Access
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 'checkout' && (
              <div className="max-w-md mx-auto py-4">
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-display font-medium text-white mb-2">Secure Checkout</h3>
                  <p className="text-sm text-zinc-400">
                    Your luxury glow-up blueprint is ready. Confirm payment structure.
                  </p>
                </div>

                <div className="bg-zinc-900 border border-white/15 rounded-2xl p-5 mb-6">
                  <div className="flex justify-between items-center mb-3 text-sm">
                    <span className="text-zinc-400">Selected Option:</span>
                    <span className="text-white font-semibold uppercase">{billingCycle} Billing</span>
                  </div>
                  <div className="flex justify-between items-center pb-3 border-b border-white/5 text-sm">
                    <span className="text-zinc-400">Rate:</span>
                    <span className="text-white font-medium">{prices[billingCycle].formatted} {billingCycle !== 'lifetime' ? '/ month' : ''}</span>
                  </div>
                  <div className="flex justify-between items-center pt-3 text-base">
                    <span className="text-zinc-300 font-medium">Total Charges:</span>
                    <span className="text-neon-blue font-bold text-lg">{prices[billingCycle].formatted}</span>
                  </div>
                </div>

                <div className="flex gap-3 mb-6">
                  <button
                    onClick={() => setPaymentMethod('stripe')}
                    className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold ${
                      paymentMethod === 'stripe'
                        ? 'border-neon-blue bg-neon-blue/10 text-white'
                        : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <CreditCard className="w-4 h-4" /> Credit Card / Stripe
                  </button>
                  <button
                    onClick={() => setPaymentMethod('paypal')}
                    className={`flex-1 py-3 rounded-xl border flex items-center justify-center gap-2 text-xs font-semibold ${
                      paymentMethod === 'paypal'
                        ? 'border-neon-purple bg-neon-purple/10 text-white'
                        : 'border-white/10 bg-zinc-900 text-zinc-400 hover:text-white'
                    }`}
                  >
                    PayPal
                  </button>
                </div>

                <div className="space-y-4">
                  {paymentMethod === 'stripe' ? (
                    <div className="space-y-3.5">
                      <div>
                        <label className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">Card Number</label>
                        <input
                          type="text"
                          defaultValue="4242 •••• •••• 1289"
                          disabled
                          className="w-full px-4 py-3 bg-zinc-900 border border-white/10 rounded-xl text-zinc-400 text-sm focus:outline-none"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">Expiry</label>
                          <input
                            type="text"
                            defaultValue="12/28"
                            disabled
                            className="w-full px-4 py-3 bg-zinc-900 border border-white/10 rounded-xl text-zinc-400 text-sm focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] uppercase tracking-wider text-zinc-500 font-semibold mb-1.5">CVV Code</label>
                          <input
                            type="text"
                            defaultValue="•••"
                            disabled
                            className="w-full px-4 py-3 bg-zinc-900 border border-white/10 rounded-xl text-zinc-400 text-sm focus:outline-none"
                          />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 rounded-xl bg-zinc-900 text-center text-xs text-zinc-400 border border-white/5 py-8">
                      Pressing payload below redirects instantly to PayPal window.
                    </div>
                  )}

                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={() => setStep('tiers')}
                      className="flex-1 py-3 px-4 rounded-xl border border-white/10 hover:bg-zinc-900 text-xs font-semibold text-zinc-400 hover:text-white transition-all uppercase"
                    >
                      Back
                    </button>
                    <button
                      onClick={handleSimulatePayment}
                      disabled={isProcessing}
                      className="flex-1 py-3 px-4 rounded-xl bg-white text-black font-bold text-xs hover:bg-zinc-200 transition-all uppercase tracking-wider flex items-center justify-center gap-2"
                    >
                      {isProcessing ? 'Processing...' : 'Authorize Upgrade'}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {step === 'success' && (
              <div className="text-center py-12 flex flex-col items-center justify-center">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: [1, 1.15, 1], opacity: 1 }}
                  transition={{ duration: 0.6 }}
                  className="w-20 h-20 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple p-0.5 flex items-center justify-center mb-6"
                >
                  <div className="w-full h-full rounded-full bg-zinc-950 flex items-center justify-center">
                    <ShieldCheck className="w-10 h-10 text-neon-blue" />
                  </div>
                </motion.div>

                <h3 className="text-3xl font-display font-medium text-white mb-2">Upgrade Confirmed</h3>
                <p className="text-zinc-400 max-w-sm mt-1.5 text-sm">
                  Welcome to the elite bracket. Humansthetics PRO is fully operational for your account. Securing secure scanning pipelines...
                </p>

                <div className="mt-8 flex gap-2 items-center text-xs text-teal-400">
                  <span className="inline-block w-2 h-2 rounded-full bg-teal-400 animate-ping"></span>
                  <span>Connecting credentials system</span>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
