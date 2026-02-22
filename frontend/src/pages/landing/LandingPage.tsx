import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  Shield,
  TrendingUp,
  Zap,
  Clock,
  CheckCircle,
  ArrowRight,
  Building2,
  HardHat,
  Users,
  FileCheck,
  Receipt,
  ClipboardCheck,
  ChevronRight,
  Star,
  Quote,
  Construction,
  Wallet,
  FileText,
  Briefcase,
  Menu,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

const features = [
  {
    icon: Building2,
    title: 'Unified Project Command',
    description: 'Centralized dashboard delivering real-time visibility across all projects, resources, and timelines with intelligent alerts.',
    color: 'blue',
  },
  {
    icon: Shield,
    title: 'RERA Compliance Studio',
    description: 'Automated regulatory compliance with AI-powered filing assistance, deadline tracking, and penalty prevention.',
    color: 'emerald',
  },
  {
    icon: Receipt,
    title: 'BOCW & CLRA Automation',
    description: 'Track labour welfare compliance, generate statutory reports, and ensure 100% adherence to BOCW and CLRA regulations.',
    color: 'violet',
  },
  {
    icon: TrendingUp,
    title: 'Financial Intelligence',
    description: 'Advanced cost control with predictive budgeting, real-time expense tracking, and cash flow optimization.',
    color: 'amber',
  },
  {
    icon: Zap,
    title: 'AI-Powered Insights',
    description: 'Get intelligent recommendations for improvement and early warnings on compliance risks and cost overruns.',
    color: 'rose',
  },
  {
    icon: Clock,
    title: 'Time-Saving Automation',
    description: 'Reduce compliance preparation time by 80% with smart templates and auto-fill capabilities.',
    color: 'cyan',
  },
];

const stats = [
  { value: '500+', label: 'Projects Delivered' },
  { value: '50K+', label: 'Workers Managed' },
  { value: '99%', label: 'Compliance Rate' },
  { value: '24/7', label: 'Support Available' },
];

const complianceTypes = [
  { name: 'RERA Compliance', icon: Building2, desc: 'Quarterly Progress Reports & registration tracking' },
  { name: 'BOCW Returns', icon: HardHat, desc: 'Annual and half-yearly welfare cess returns' },
  { name: 'CLRA Form Generation', icon: FileCheck, desc: 'Contract labour regulation compliance' },
  { name: 'DPDP Compliance', icon: Shield, desc: 'Digital Personal Data Protection Act adherence' },
  { name: 'Financial Audit', icon: Wallet, desc: 'Comprehensive financial reporting & GST tracking' },
  { name: 'Document Vault', icon: FileText, desc: 'Blockchain-verified audit trails & approvals' },
];

const testimonials = [
  {
    quote: "NirmanSetu transformed our project management. The RERA compliance automation alone saved us countless hours and potential penalties worth crores.",
    author: "Rajesh Sharma",
    role: "Managing Director, Sharma Developers",
  },
  {
    quote: "The financial intelligence dashboard gives us real-time visibility into project costs. We've reduced budget overruns by 40% since implementation.",
    author: "Priya Patel",
    role: "CFO, Patel Construction Group",
  },
  {
    quote: "Managing labour compliance across 15 sites was impossible before NirmanSetu. Now everything is automated, audit-ready, and penalty-free.",
    author: "Amit Kumar",
    role: "VP Operations, Kumar Infrastructure",
  },
];

const governmentSchemes = [
  { name: 'RERA Registration', status: 'Compliant', icon: Building2 },
  { name: 'BOCW Welfare', status: 'Tracking', icon: HardHat },
  { name: 'CLRA Compliance', status: 'Reporting', icon: Users },
  { name: 'GST Returns', status: 'Analytics', icon: Receipt },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    element?.scrollIntoView({ behavior: 'smooth' });
    setIsMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Navigation */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'bg-white/90 backdrop-blur-xl border-b border-slate-200 shadow-sm' : 'bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-emerald-500 flex items-center justify-center">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                NirmanSetu
              </span>
            </div>
            <div className="hidden md:flex items-center gap-8">
              <button onClick={() => scrollToSection('features')} className="text-slate-600 hover:text-blue-600 transition-colors">Features</button>
              <button onClick={() => scrollToSection('compliance')} className="text-slate-600 hover:text-blue-600 transition-colors">Compliance</button>
              <button onClick={() => scrollToSection('schemes')} className="text-slate-600 hover:text-blue-600 transition-colors">Regulations</button>
              <Button onClick={() => navigate('/login')} className="bg-blue-600 hover:bg-blue-700">
                Get Started
              </Button>
            </div>
            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden bg-white border-b border-slate-200">
            <div className="px-4 py-4 space-y-2">
              <button onClick={() => scrollToSection('features')} className="block w-full text-left px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Features</button>
              <button onClick={() => scrollToSection('compliance')} className="block w-full text-left px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Compliance</button>
              <button onClick={() => scrollToSection('schemes')} className="block w-full text-left px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium">Regulations</button>
              <div className="pt-4">
                <Button onClick={() => navigate('/login')} className="w-full bg-blue-600 hover:bg-blue-700">
                  Get Started
                </Button>
              </div>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 rounded-full text-blue-600 text-sm font-medium mb-6">
                <Star className="w-4 h-4" />
                Trusted by 500+ Construction Companies
              </div>
              <h1 className="text-5xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Build the Future{' '}
                <span className="bg-gradient-to-r from-blue-600 to-emerald-500 bg-clip-text text-transparent">
                  Smarter
                </span>
              </h1>
              <p className="text-xl text-slate-600 mb-8 leading-relaxed">
                India's most intelligent construction management platform. Unify projects, 
                automate compliance, and optimize your workforce—all in one powerful ecosystem.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button 
                  size="lg" 
                  onClick={() => navigate('/login')}
                  className="bg-blue-600 hover:bg-blue-700 text-lg px-8"
                >
                  Start Free Trial
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                <Button 
                  size="lg" 
                  variant="outline"
                  className="text-lg px-8"
                  onClick={() => navigate('/login')}
                >
                  View Demo
                </Button>
              </div>
              <div className="flex items-center gap-6 mt-8 pt-8 border-t border-slate-200">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-emerald-400 border-2 border-white"
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600">Rated 4.9/5 by 500+ companies</p>
                </div>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="relative"
            >
              <div className="relative bg-gradient-to-br from-blue-50 to-emerald-50 rounded-3xl p-8">
                <div className="bg-white rounded-2xl shadow-2xl p-6">
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-sm text-slate-500">RERA Compliance Report</p>
                      <p className="text-lg font-semibold text-slate-900">QPR Q4 2025-26</p>
                    </div>
                    <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                      <CheckCircle className="w-6 h-6 text-green-600" />
                    </div>
                  </div>
                  <div className="space-y-4">
                    {[
                      { label: 'Project Progress', status: 'Complete', color: 'green' },
                      { label: 'Financial Status', status: 'Complete', color: 'green' },
                      { label: 'Worker Details', status: 'Complete', color: 'green' },
                      { label: 'Document Upload', status: 'In Progress', color: 'amber' },
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between">
                        <span className="text-sm text-slate-600">{item.label}</span>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          item.color === 'green' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {item.status}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-6 pt-6 border-t border-slate-100">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-2xl font-bold text-slate-900">98%</p>
                        <p className="text-xs text-slate-500">Compliance Score</p>
                      </div>
                      <Button size="sm" className="bg-blue-600">
                        Generate Report
                      </Button>
                    </div>
                  </div>
                </div>
                {/* Floating elements */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                  className="absolute -top-4 -right-4 bg-white rounded-xl shadow-lg p-4"
                >
                  <BarChart3 className="w-8 h-8 text-blue-600" />
                </motion.div>
                <motion.div
                  animate={{ y: [0, 10, 0] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 0.5 }}
                  className="absolute -bottom-4 -left-4 bg-white rounded-xl shadow-lg p-4"
                >
                  <Shield className="w-8 h-8 text-emerald-600" />
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <p className="text-4xl font-bold text-slate-900">{stat.value}</p>
                <p className="text-slate-600 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Why Construction Leaders Choose NirmanSetu
            </h2>
            <p className="text-lg text-slate-600">
              Comprehensive tools designed specifically for the Indian construction industry. 
              While other software manages basic operations, we specialize in critical compliance and reporting.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl p-6 border border-slate-200 hover:border-blue-300 hover:shadow-lg transition-all group"
              >
                <div className={`w-12 h-12 rounded-xl bg-${feature.color}-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <feature.icon className={`w-6 h-6 text-${feature.color}-600`} />
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance Types Section */}
      <section id="compliance" className="py-20 bg-gradient-to-br from-blue-50 to-emerald-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Comprehensive Compliance Suite
            </h2>
            <p className="text-lg text-slate-600">
              Generate all mandatory reports required by RERA, BOCW, CLRA, and other regulatory bodies.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {complianceTypes.map((item, index) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <item.icon className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-slate-900">{item.name}</h3>
                    <p className="text-sm text-slate-600 mt-1">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Government Schemes Section */}
      <section id="schemes" className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
                Track Regulatory Requirements & Benefits
              </h2>
              <p className="text-lg text-slate-600 mb-8">
                Stay updated with the latest regulations for construction businesses. 
                Track compliance, apply for benefits, and generate required reports automatically.
              </p>
              <div className="space-y-4">
                {governmentSchemes.map((scheme, index) => (
                  <motion.div
                    key={scheme.name}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    viewport={{ once: true }}
                    className="flex items-center justify-between p-4 bg-slate-50 rounded-xl"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <scheme.icon className="w-5 h-5 text-blue-600" />
                      </div>
                      <span className="font-medium text-slate-900">{scheme.name}</span>
                    </div>
                    <span className="px-3 py-1 bg-green-100 text-green-700 text-sm rounded-full">
                      {scheme.status}
                    </span>
                  </motion.div>
                ))}
              </div>
            </div>
            <div className="bg-gradient-to-br from-blue-600 to-emerald-500 rounded-3xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-6">Additional Compliance Supported</h3>
              <div className="space-y-4">
                {[
                  'ESI & PF Returns',
                  'Professional Tax Compliance',
                  'Labour Welfare Fund',
                  'Contractor License Renewal',
                  'Building Plan Approvals',
                  'Fire Safety Compliance',
                  'Environmental Clearances',
                  'Municipal Corporation Filings',
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-emerald-300" />
                    <span className="text-blue-50">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Trusted by Industry Leaders
            </h2>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-2xl p-6 shadow-sm"
              >
                <Quote className="w-8 h-8 text-blue-200 mb-4" />
                <p className="text-slate-700 mb-6 italic">"{testimonial.quote}"</p>
                <div>
                  <p className="font-semibold text-slate-900">{testimonial.author}</p>
                  <p className="text-sm text-slate-500">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <div className="bg-gradient-to-r from-blue-600 to-emerald-500 rounded-3xl p-12 text-center text-white">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">
              Ready to Transform Your Construction Business?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join 500+ construction companies already building smarter with NirmanSetu. 
              Start your free trial today.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button 
                size="lg" 
                onClick={() => navigate('/login')}
                className="bg-white text-blue-600 hover:bg-blue-50 text-lg px-8"
              >
                Get Started Free
                <ChevronRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={() => navigate('/login')}
                className="border-white text-white hover:bg-white/10 text-lg px-8"
              >
                Schedule Demo
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-emerald-500 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">NirmanSetu</span>
              </div>
              <p className="text-sm text-slate-400">
                Intelligent construction management platform designed specifically for Indian construction businesses.
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm">
                <li><button onClick={() => scrollToSection('features')} className="hover:text-white transition-colors">Features</button></li>
                <li><button onClick={() => scrollToSection('compliance')} className="hover:text-white transition-colors">Compliance</button></li>
                <li><a href="#" className="hover:text-white transition-colors">Pricing</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Security</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Resources</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">Documentation</a></li>
                <li><a href="#" className="hover:text-white transition-colors">API Reference</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Blog</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Support</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">About</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Careers</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Contact</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-sm text-center">
            <p>© 2025 NirmanSetu Technologies Pvt. Ltd. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
