import React, { useState } from 'react';
import { Mail, Phone, MapPin, CheckCircle, HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

export const About = () => {
  return (
    <div className="space-y-12 font-sans py-6">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          About <span className="text-blue-600">RentTech</span>
        </h1>
        <p className="text-slate-500 text-base md:text-lg">
          The ultimate peer-to-peer equipment sharing marketplace for creators, filmmakers, and tech enthusiasts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center max-w-5xl mx-auto">
        <div className="space-y-5">
          <h2 className="text-2xl font-bold text-slate-800">Our Mission</h2>
          <p className="text-slate-500 leading-relaxed text-sm">
            At RentTech, we believe that access to high-quality production gear shouldn't be limited by exorbitant purchase prices. By connecting local equipment owners with creators who need reliable gear, we foster a collaborative, sustainable ecosystem.
          </p>
          <p className="text-slate-500 leading-relaxed text-sm">
            Whether you need a cinema camera for a weekend shoot or want to generate passive income from your idle drone, RentTech provides the security, trust, and ease-of-use to make peer-to-peer sharing seamless.
          </p>
        </div>
        <div className="bg-gradient-to-tr from-blue-500 to-indigo-600 rounded-2xl p-8 text-white shadow-stitch-lg space-y-6">
          <h3 className="font-extrabold text-xl">The RentTech Standard</h3>
          <div className="space-y-4">
            <div className="flex gap-3 items-start">
              <CheckCircle className="h-5 w-5 text-blue-200 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-50">Verified Users (mandatory KYC before any trade or listing)</p>
            </div>
            <div className="flex gap-3 items-start">
              <CheckCircle className="h-5 w-5 text-blue-200 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-50">Secure Transactions & Automated Booking Invoices</p>
            </div>
            <div className="flex gap-3 items-start">
              <CheckCircle className="h-5 w-5 text-blue-200 shrink-0 mt-0.5" />
              <p className="text-sm text-blue-50">Local pickup & handoff checksheets for complete transparency</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const Contact = () => {
  const [submitted, setSubmitted] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name && email && message) {
      setSubmitted(true);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-12 font-sans py-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Contact <span className="text-blue-600">Us</span>
        </h1>
        <p className="text-slate-500 text-sm md:text-base max-w-lg mx-auto">
          Have questions about listings, verification, or payments? Our support team is here to help you.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Info list */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-stitch-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-base">Contact Details</h3>
            
            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Email</p>
                <p className="text-sm font-semibold text-slate-700">support@renttech.com</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Phone</p>
                <p className="text-sm font-semibold text-slate-700">+1 (555) 019-2834</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Office</p>
                <p className="text-sm font-semibold text-slate-700 text-wrap">100 Tech Plaza, Coimbatore, IN</p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-stitch-sm">
          {submitted ? (
            <div className="text-center py-10 space-y-4">
              <div className="mx-auto h-12 w-12 rounded-full bg-green-50 border border-green-200 flex items-center justify-center text-green-600">
                <CheckCircle className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold text-slate-800">Message Sent!</h3>
              <p className="text-slate-500 text-sm max-w-sm mx-auto">
                Thank you for reaching out. A support agent will review your request and follow up within 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm"
                    placeholder="John Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm"
                    placeholder="john@example.com"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Message</label>
                <textarea
                  rows="4"
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 text-slate-800 px-3.5 py-2.5 rounded-lg focus:outline-none focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 text-sm"
                  placeholder="How can we help you?"
                ></textarea>
              </div>
              <button
                type="submit"
                className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg text-sm font-bold shadow-md shadow-blue-600/10 transition-colors"
              >
                Send Message
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export const FAQ = () => {
  const faqItems = [
    {
      q: "Can I search and browse equipment without creating an account?",
      a: "Yes! You can explore the public RentTech landing page, search catalog items, review pricing, specifications, and read owner ratings without logging in."
    },
    {
      q: "Why is KYC identity verification required?",
      a: "To protect our community. RentTech requires users to complete KYC document validation (Passport, Drivers License, or national ID) before list creation, renting, messaging owners, or completing booking checkouts."
    },
    {
      q: "How does the rental conversation work?",
      a: "Once you find an available item and verify your KYC, you can click 'Contact Owner' to open a private WebSocket chat where you can coordinate pickup dates, verify accessories, and clarify conditions."
    },
    {
      q: "What payment methods are supported?",
      a: "We support simulated payments (credit cards, digital wallets) with automated secure invoicing, keeping security deposits held until handoff completion."
    },
    {
      q: "What happens if my KYC submission is rejected?",
      a: "If an admin rejects your document, you'll receive a detailed rejection reason dashboard banner notification (e.g. 'Document blurred') and can immediately resubmit a clear photo."
    }
  ];

  const [openIndex, setOpenIndex] = useState(null);

  const toggleItem = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="max-w-3xl mx-auto space-y-12 font-sans py-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight">
          Frequently Asked <span className="text-blue-600">Questions</span>
        </h1>
        <p className="text-slate-500 text-sm md:text-base">
          Get quick answers to the most common questions about the RentTech marketplace.
        </p>
      </div>

      <div className="space-y-4">
        {faqItems.map((item, index) => {
          const isOpen = openIndex === index;
          return (
            <div key={index} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-stitch-sm">
              <button
                onClick={() => toggleItem(index)}
                className="w-full px-6 py-4.5 text-left flex justify-between items-center hover:bg-slate-50/50 transition-colors"
              >
                <span className="font-bold text-slate-800 text-sm md:text-base flex items-center gap-2">
                  <HelpCircle className="h-5 w-5 text-blue-500 shrink-0" />
                  {item.q}
                </span>
                {isOpen ? <ChevronUp className="h-5 w-5 text-slate-400" /> : <ChevronDown className="h-5 w-5 text-slate-400" />}
              </button>
              {isOpen && (
                <div className="px-6 pb-5 pt-1 text-slate-500 text-sm leading-relaxed border-t border-slate-100 bg-slate-50/20">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
