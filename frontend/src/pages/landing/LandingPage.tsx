import { useEffect, useRef, useState } from 'react';
import { motion, useScroll, useTransform, useInView, AnimatePresence } from 'framer-motion';
import { 
  Building2, 
  Shield, 
  Users, 
  TrendingUp, 
  FileCheck, 
  HardHat,
  ArrowRight,
  Play,
  Star,
  CheckCircle2,
  Menu,
  X,
  Zap,
  Clock,
  Lock,
  BarChart3,
  ChevronRight,
  Quote,
  Award,
  HeartHandshake,
  Briefcase,
  Layers,
  Cpu,
  Target,
  Sparkles,
  Globe
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';

// Animated counter hook
function useCountUp(end: number, duration: number = 2) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  
  useEffect(() => {
    if (isInView) {
      let startTime: number;
      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / (duration * 1000), 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isInView, end, duration]);
  
  return { count, ref };
}

// Animated gradient text
function GradientText({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`bg-gradient-to-r from-brand-600 via-purple-600 to-brand-600 bg-clip-text text-transparent animate-gradient bg-[length:200%_auto] ${className}`}>
      {children}
    </span>
  );
}

// Floating card component
function FloatingCard({ 
  icon: Icon, 
  label, 
  value, 
  trend,
  delay = 0,
  className = '' 
}: { 
  icon: React.ElementType;
  label: string;
  value: string;
  trend: string;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      className={`bg-white/90 backdrop-blur-xl rounded-2xl p-4 shadow-xl shadow-slate-900/10 border border-slate-200/50 ${className}`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center">
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-xs text-slate-500 font-medium">{label}</p>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-slate-900">{value}</span>
            <span className="text-xs text-emerald-600 font-medium">{trend}</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// Feature card with hover effects
function FeatureCard({ 
  icon: Icon, 
  title, 
  description, 
  delay = 0,
  color = 'brand'
}: { 
  icon: React.ElementType;
  title: string;
  description: string;
  delay?: number;
  color?: 'brand' | 'purple' | 'emerald' | 'amber';
}) {
  const colorClasses = {
    brand: 'from-brand-500/20 to-brand-600/20 group-hover:from-brand-500/30 group-hover:to-brand-600/30',
    purple: 'from-purple-500/20 to-purple-600/20 group-hover:from-purple-500/30 group-hover:to-purple-600/30',
    emerald: 'from-emerald-500/20 to-emerald-600/20 group-hover:from-emerald-500/30 group-hover:to-emerald-600/30',
    amber: 'from-amber-500/20 to-amber-600/20 group-hover:from-amber-500/30 group-hover:to-amber-600/30',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-50px' }}
      transition={{ duration: 0.5, delay }}
      className="group relative"
    >
      <div className="relative p-8 rounded-3xl bg-white border border-slate-200/50 shadow-lg shadow-slate-900/5 hover:shadow-2xl hover:shadow-brand-500/10 hover:border-brand-200 transition-all duration-500 overflow-hidden">
        {/* Background gradient */}
        <div className={`absolute inset-0 bg-gradient-to-br ${colorClasses[color]} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
        
        {/* Icon */}
        <div className={`relative w-14 h-14 rounded-2xl bg-gradient-to-br ${colorClasses[color].split(' ')[0]} ${colorClasses[color].split(' ')[2]} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500`}>
          <Icon className={`w-7 h-7 ${
            color === 'brand' ? 'text-brand-600' :
            color === 'purple' ? 'text-purple-600' :
            color === 'emerald' ? 'text-emerald-600' : 'text-amber-600'
          }`} />
        </div>
        
        {/* Content */}
        <h3 className="relative text-xl font-bold text-slate-900 mb-3 group-hover:text-brand-700 transition-colors">
          {title}
        </h3>
        <p className="relative text-slate-600 leading-relaxed">
          {description}
        </p>
        
        {/* Arrow link */}
        <div className="relative mt-6 flex items-center gap-2 text-brand-600 font-medium opacity-0 group-hover:opacity-100 transform translate-x-[-10px] group-hover:translate-x-0 transition-all duration-300">
          <span>Learn more</span>
          <ArrowRight className="w-4 h-4" />
        </div>
      </div>
    </motion.div>
  );
}

// Stat card
function StatCard({ value, suffix, label, delay = 0 }: { value: number; suffix: string; label: string; delay?: number }) {
  const { count, ref } = useCountUp(value);
  
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="text-center"
    >
      <div className="text-5xl md:text-6xl font-bold text-slate-900 mb-2">
        {count}{suffix}
      </div>
      <div className="text-slate-500 font-medium">{label}</div>
    </motion.div>
  );
}

// Testimonial card
function TestimonialCard({ quote, author, role, company, delay = 0 }: { quote: string; author: string; role: string; company: string; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className="relative p-8 rounded-3xl bg-white border border-slate-200/50 shadow-lg shadow-slate-900/5"
    >
      <Quote className="w-10 h-10 text-brand-200 mb-4" />
      <p className="text-slate-700 text-lg leading-relaxed mb-6">{quote}</p>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-bold text-lg">
          {author.charAt(0)}
        </div>
        <div>
          <div className="font-semibold text-slate-900">{author}</div>
          <div className="text-sm text-slate-500">{role}, {company}</div>
        </div>
      </div>
    </motion.div>
  );
}

// Pricing card
function PricingCard({ name, price, period, description, features, popular = false, delay = 0 }: { name: string; price: string; period: string; description: string; features: string[]; popular?: boolean; delay?: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay }}
      className={`relative rounded-3xl p-8 ${popular ? 'bg-gradient-to-br from-brand-600 to-brand-800 text-white shadow-2xl shadow-brand-500/40 scale-105 z-10' : 'bg-white border border-slate-200 text-slate-900'}`}
    >
      {popular && (
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-amber-400 text-amber-900 rounded-full text-sm font-bold shadow-lg">
          Most Popular
        </div>
      )}
      
      <div className="mb-6">
        <h3 className={`text-xl font-bold mb-2 ${popular ? 'text-white' : 'text-slate-900'}`}>{name}</h3>
        <p className={`text-sm ${popular ? 'text-brand-100' : 'text-slate-500'}`}>{description}</p>
      </div>
      
      <div className="mb-6">
        <span className={`text-5xl font-bold ${popular ? 'text-white' : 'text-slate-900'}`}>{price}</span>
        <span className={popular ? 'text-brand-200' : 'text-slate-500'}>{period}</span>
      </div>
      
      <ul className="space-y-4 mb-8">
        {features.map((feature) => (
          <li key={feature} className="flex items-center gap-3">
            <CheckCircle2 className={`w-5 h-5 flex-shrink-0 ${popular ? 'text-white' : 'text-brand-500'}`} />
            <span className={popular ? 'text-white' : 'text-slate-600'}>{feature}</span>
          </li>
        ))}
      </ul>
      
      <Button 
        className={`w-full py-6 text-lg font-semibold rounded-xl transition-all duration-300 ${
          popular 
            ? 'bg-white text-brand-600 hover:bg-brand-50' 
            : 'bg-brand-600 text-white hover:bg-brand-700'
        }`}
      >
        Get Started
        <ArrowRight className="ml-2 w-5 h-5" />
      </Button>
    </motion.div>
  );
}

export function LandingPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();
  const heroRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll();
  const heroOpacity = useTransform(scrollYProgress, [0, 0.3], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.3], [1, 0.95]);
  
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

  const navItems = [
    { label: 'Features', id: 'features' },
    { label: 'Solutions', id: 'solutions' },
    { label: 'Pricing', id: 'pricing' },
    { label: 'Testimonials', id: 'testimonials' },
  ];

  const features = [
    {
      icon: Building2,
      title: "Unified Project Command",
      description: "Centralized dashboard delivering real-time visibility across all projects, resources, and timelines with intelligent alerts.",
      color: 'brand' as const
    },
    {
      icon: Shield,
      title: "RERA Compliance Studio",
      description: "Automated regulatory compliance with AI-powered filing assistance, deadline tracking, and penalty prevention.",
      color: 'purple' as const
    },
    {
      icon: Users,
      title: "Workforce Intelligence",
      description: "Complete labour management with biometric attendance, automated wage calculations, and welfare compliance.",
      color: 'emerald' as const
    },
    {
      icon: TrendingUp,
      title: "Financial Analytics",
      description: "Advanced cost control with predictive budgeting, real-time expense tracking, and cash flow optimization.",
      color: 'amber' as const
    },
    {
      icon: FileCheck,
      title: "Smart Document Vault",
      description: "Enterprise-grade document management with OCR, approval workflows, and blockchain-verified audit trails.",
      color: 'brand' as const
    },
    {
      icon: HardHat,
      title: "Safety Command Center",
      description: "Proactive safety management with incident tracking, compliance calendars, and automated risk mitigation.",
      color: 'purple' as const
    }
  ];

  const stats = [
    { value: 500, suffix: '+', label: 'Projects Delivered' },
    { value: 50, suffix: 'K+', label: 'Workers Managed' },
    { value: 99, suffix: '%', label: 'Compliance Rate' },
    { value: 2, suffix: 'B+', label: 'Value Managed (₹)' },
  ];

  const testimonials = [
    {
      quote: "NirmanSetu transformed our project management. The RERA compliance automation alone saved us countless hours and potential penalties worth crores.",
      author: "Rajesh Sharma",
      role: "Managing Director",
      company: "Sharma Developers"
    },
    {
      quote: "The financial intelligence dashboard gives us real-time visibility into project costs. We've reduced budget overruns by 40% since implementation.",
      author: "Priya Patel",
      role: "Chief Financial Officer",
      company: "Patel Construction Group"
    },
    {
      quote: "Managing labour compliance across 15 sites was impossible before NirmanSetu. Now everything is automated, audit-ready, and penalty-free.",
      author: "Amit Kumar",
      role: "VP Operations",
      company: "Kumar Infrastructure"
    }
  ];

  const solutionTabs = [
    {
      icon: Layers,
      title: "Project Management",
      description: "End-to-end project lifecycle management with Gantt charts, resource allocation, and milestone tracking.",
      features: ["Real-time Progress Tracking", "Resource Optimization", "Milestone Alerts", "Vendor Management"]
    },
    {
      icon: Shield,
      title: "Compliance Automation",
      description: "Stay ahead of RERA, CLRA, BOCW, and DPDP regulations with automated filings and compliance calendars.",
      features: ["RERA QPR Automation", "CLRA Form Generation", "BOCW Cess Calculator", "DPDP Consent Management"]
    },
    {
      icon: BarChart3,
      title: "Financial Control",
      description: "Comprehensive financial management with cost tracking, payment workflows, and tax exposure monitoring.",
      features: ["Cost Center Tracking", "Payment Requisitions", "GST/TDS Management", "Budget Variance Analysis"]
    },
    {
      icon: Cpu,
      title: "AI-Powered Insights",
      description: "Machine learning algorithms analyze your data to predict delays, cost overruns, and compliance risks.",
      features: ["Predictive Analytics", "Risk Scoring", "Anomaly Detection", "Smart Recommendations"]
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans overflow-x-hidden">
      {/* Progress bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-gradient-to-r from-brand-500 via-purple-500 to-brand-500 z-50 origin-left"
        style={{ scaleX: scrollYProgress }}
      />

      {/* Navigation */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5 }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
          isScrolled ? 'bg-white/90 backdrop-blur-xl shadow-lg shadow-slate-900/5 border-b border-slate-200/50' : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center shadow-lg shadow-brand-500/30">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <span className={`text-xl font-bold ${isScrolled ? 'text-slate-900' : 'text-slate-900'}`}>
                NirmanSetu
              </span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => scrollToSection(item.id)}
                  className={`text-sm font-medium transition-colors hover:text-brand-600 ${
                    isScrolled ? 'text-slate-600' : 'text-slate-600'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* CTA Buttons */}
            <div className="hidden md:flex items-center gap-4">
              <Button 
                variant="ghost" 
                onClick={() => navigate('/login')}
                className="text-slate-600 hover:text-slate-900"
              >
                Sign In
              </Button>
              <Button 
                onClick={() => navigate('/login')}
                className="bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-500/30"
              >
                Start Free Trial
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 rounded-lg hover:bg-slate-100"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden bg-white border-b border-slate-200"
            >
              <div className="px-4 py-4 space-y-2">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => scrollToSection(item.id)}
                    className="block w-full text-left px-4 py-3 text-slate-600 hover:bg-slate-50 rounded-lg font-medium"
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-4 space-y-2">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/login')}
                  >
                    Sign In
                  </Button>
                  <Button 
                    className="w-full bg-brand-600 hover:bg-brand-700"
                    onClick={() => navigate('/login')}
                  >
                    Start Free Trial
                  </Button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-20 overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-slate-50 via-white to-brand-50/50" />
        
        {/* Animated blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <motion.div
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0],
              x: [0, 50, 0],
              y: [0, 30, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute -top-40 -right-40 w-[800px] h-[800px] rounded-full bg-gradient-to-br from-brand-200/40 to-purple-200/40 blur-3xl"
          />
          <motion.div
            animate={{ 
              scale: [1, 1.3, 1],
              rotate: [0, -60, 0],
              x: [0, -30, 0],
              y: [0, 50, 0]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
            className="absolute -bottom-40 -left-40 w-[600px] h-[600px] rounded-full bg-gradient-to-br from-purple-200/40 to-brand-200/40 blur-3xl"
          />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left content */}
            <motion.div style={{ opacity: heroOpacity, scale: heroScale }}>
              {/* Badge */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-brand-100 rounded-full mb-8"
              >
                <Sparkles className="w-4 h-4 text-brand-600" />
                <span className="text-brand-700 font-semibold text-sm">
                  Trusted by 500+ Construction Companies
                </span>
              </motion.div>

              {/* Heading */}
              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold text-slate-900 leading-[1.1] mb-6"
              >
                Build Smarter with{' '}
                <GradientText>NirmanSetu</GradientText>
              </motion.h1>

              {/* Subheading */}
              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.2 }}
                className="text-xl text-slate-600 mb-8 leading-relaxed max-w-xl"
              >
                India's most comprehensive construction management platform. Unify projects, compliance, 
                finances, and workforce in one intelligent ecosystem.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 mb-12"
              >
                <Button
                  size="lg"
                  onClick={() => navigate('/login')}
                  className="bg-brand-600 hover:bg-brand-700 text-white px-8 py-6 text-lg rounded-xl shadow-xl shadow-brand-500/30 hover:shadow-2xl transition-all group"
                >
                  Start Free Trial
                  <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="px-8 py-6 text-lg rounded-xl border-2 border-slate-300 hover:border-brand-300 hover:bg-brand-50/50 group"
                >
                  <Play className="mr-2 w-5 h-5 text-brand-600" />
                  Watch Demo
                </Button>
              </motion.div>

              {/* Trust indicators */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.5 }}
                className="flex items-center gap-6 text-sm text-slate-500"
              >
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  <span>14-day free trial</span>
                </div>
              </motion.div>
            </motion.div>

            {/* Right content - Floating cards */}
            <motion.div style={{ opacity: heroOpacity }} className="relative hidden lg:block">
              <FloatingCard 
                icon={Building2} 
                label="Active Projects" 
                value="24" 
                trend="+12%" 
                delay={0.4}
                className="absolute top-0 right-0"
              />
              <FloatingCard 
                icon={Users} 
                label="Workers on Site" 
                value="1,247" 
                trend="+5%" 
                delay={0.5}
                className="absolute top-32 right-20"
              />
              <FloatingCard 
                icon={TrendingUp} 
                label="Budget Utilized" 
                value="₹45.2Cr" 
                trend="On Track" 
                delay={0.6}
                className="absolute top-64 right-0"
              />
              <FloatingCard 
                icon={Shield} 
                label="Compliance Score" 
                value="98.5%" 
                trend="Excellent" 
                delay={0.7}
                className="absolute top-96 right-24"
              />
              
              {/* Central dashboard preview */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="relative w-[500px] h-[400px] rounded-3xl bg-gradient-to-br from-slate-900 to-slate-800 shadow-2xl shadow-slate-900/30 p-6 overflow-hidden"
              >
                <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHdpZHRoPSI0MCIgaGVpZ2h0PSI0MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgNDBoNDBWMEgwdi41aDM5LjV2MzlIMHoiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMyIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNhKSIvPjwvc3ZnPg==')] opacity-50" />
                <div className="relative">
                  <div className="flex items-center gap-2 mb-6">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <div className="w-3 h-3 rounded-full bg-amber-500" />
                    <div className="w-3 h-3 rounded-full bg-emerald-500" />
                  </div>
                  <div className="space-y-4">
                    <div className="h-8 bg-white/10 rounded-lg w-3/4" />
                    <div className="grid grid-cols-3 gap-4">
                      <div className="h-20 bg-white/5 rounded-xl" />
                      <div className="h-20 bg-white/5 rounded-xl" />
                      <div className="h-20 bg-white/5 rounded-xl" />
                    </div>
                    <div className="h-32 bg-white/5 rounded-xl" />
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-24 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {stats.map((stat, index) => (
              <StatCard key={stat.label} {...stat} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-brand-100 text-brand-700 rounded-full text-sm font-semibold mb-6"
            >
              <Zap className="w-4 h-4" />
              Powerful Features
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-slate-900 mb-6"
            >
              Everything you need to{' '}
              <GradientText>build better</GradientText>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-slate-600"
            >
              Comprehensive tools designed specifically for the Indian construction industry
            </motion.p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} {...feature} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* Solutions Section - Interactive Tabs */}
      <section id="solutions" className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-full text-sm font-semibold mb-6"
            >
              <Target className="w-4 h-4" />
              Solutions
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-slate-900 mb-6"
            >
              Built for every stakeholder
            </motion.h2>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Tab buttons */}
            <div className="space-y-4">
              {solutionTabs.map((tab, index) => (
                <motion.button
                  key={tab.title}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => setActiveTab(index)}
                  className={`w-full text-left p-6 rounded-2xl transition-all duration-300 ${
                    activeTab === index 
                      ? 'bg-white shadow-xl shadow-slate-900/10 border-2 border-brand-200' 
                      : 'bg-white/50 border-2 border-transparent hover:bg-white hover:shadow-lg'
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                      activeTab === index ? 'bg-brand-100' : 'bg-slate-100'
                    }`}>
                      <tab.icon className={`w-6 h-6 ${activeTab === index ? 'text-brand-600' : 'text-slate-500'}`} />
                    </div>
                    <div className="flex-1">
                      <h3 className={`font-bold text-lg mb-1 ${activeTab === index ? 'text-slate-900' : 'text-slate-600'}`}>
                        {tab.title}
                      </h3>
                      <p className="text-slate-500 text-sm">{tab.description}</p>
                    </div>
                    <ChevronRight className={`w-5 h-5 transition-transform ${
                      activeTab === index ? 'text-brand-500 rotate-90' : 'text-slate-400'
                    }`} />
                  </div>
                </motion.button>
              ))}
            </div>

            {/* Active tab content */}
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="relative"
            >
              <div className="bg-white rounded-3xl p-8 shadow-2xl shadow-slate-900/10 border border-slate-200">
                <div className="flex items-center gap-4 mb-8">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-600 flex items-center justify-center shadow-lg shadow-brand-500/30">
                    {(() => {
                      const Icon = solutionTabs[activeTab].icon;
                      return <Icon className="w-8 h-8 text-white" />;
                    })()}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-slate-900">{solutionTabs[activeTab].title}</h3>
                    <p className="text-slate-500">{solutionTabs[activeTab].description}</p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  {solutionTabs[activeTab].features.map((feature, index) => (
                    <motion.div
                      key={feature}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center gap-3 p-4 bg-slate-50 rounded-xl"
                    >
                      <div className="w-8 h-8 rounded-lg bg-brand-100 flex items-center justify-center flex-shrink-0">
                        <CheckCircle2 className="w-4 h-4 text-brand-600" />
                      </div>
                      <span className="font-medium text-slate-700">{feature}</span>
                    </motion.div>
                  ))}
                </div>

                <div className="mt-8 p-6 bg-gradient-to-br from-brand-50 to-purple-50 rounded-2xl">
                  <div className="flex items-center gap-4">
                    <Clock className="w-5 h-5 text-brand-600" />
                    <span className="text-brand-800 font-medium">Save up to 20 hours per week with automation</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-100 text-amber-700 rounded-full text-sm font-semibold mb-6"
            >
              <Star className="w-4 h-4 fill-amber-500" />
              Customer Stories
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-slate-900 mb-6"
            >
              Loved by construction{' '}
              <GradientText>leaders</GradientText>
            </motion.h2>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <TestimonialCard key={testimonial.author} {...testimonial} delay={index * 0.1} />
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-32 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <motion.span
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 rounded-full text-sm font-semibold mb-6"
            >
              <Lock className="w-4 h-4" />
              Simple Pricing
            </motion.span>
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="text-4xl md:text-5xl font-bold text-slate-900 mb-6"
            >
              Plans for every scale
            </motion.h2>
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="text-xl text-slate-600"
            >
              Start free, scale as you grow. No hidden fees.
            </motion.p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto items-center">
            <PricingCard
              name="Starter"
              price="₹4,999"
              period="/project/month"
              description="Perfect for small builders"
              features={["Up to 3 projects", "Basic RERA compliance", "10 users", "Standard support", "Mobile app access"]}
              delay={0}
            />
            <PricingCard
              name="Professional"
              price="₹14,999"
              period="/project/month"
              description="For growing construction firms"
              features={["Unlimited projects", "Advanced RERA studio", "Unlimited users", "Priority support", "Custom workflows", "API access"]}
              popular={true}
              delay={0.1}
            />
            <PricingCard
              name="Enterprise"
              price="Custom"
              period=""
              description="For large-scale developers"
              features={["Everything in Pro", "Dedicated account manager", "Custom integrations", "On-premise option", "SLA guarantee", "Training & onboarding"]}
              delay={0.2}
            />
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-brand-600 via-brand-700 to-purple-700" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImEiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTTAgNjBoNjBWMGg2MHY2MEgwVjB6IiBmaWxsPSIjZmZmIiBmaWxsLW9wYWNpdHk9IjAuMDMiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjYSkiLz48L3N2Zz4=')] opacity-50" />
        
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
              Ready to transform your construction business?
            </h2>
            <p className="text-xl text-brand-100 mb-10 max-w-2xl mx-auto">
              Join 500+ construction companies already building smarter with NirmanSetu. 
              Start your free trial today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button
                size="lg"
                onClick={() => navigate('/login')}
                className="bg-white text-brand-600 hover:bg-brand-50 px-8 py-6 text-lg rounded-xl shadow-2xl"
              >
                Start Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="border-2 border-white/30 text-white hover:bg-white/10 px-8 py-6 text-lg rounded-xl"
              >
                <Globe className="mr-2 w-5 h-5" />
                Schedule Demo
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-5 gap-12 mb-12">
            <div className="md:col-span-2">
              <Link to="/" className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">NirmanSetu</span>
              </Link>
              <p className="text-slate-400 mb-6 max-w-sm">
                India's most comprehensive construction management platform. 
                Unifying projects, compliance, and workforce in one intelligent ecosystem.
              </p>
              <div className="flex items-center gap-4">
                {[Globe, Lock, Award].map((Icon, i) => (
                  <div key={i} className="w-10 h-10 rounded-lg bg-slate-800 flex items-center justify-center hover:bg-slate-700 transition-colors cursor-pointer">
                    <Icon className="w-5 h-5" />
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Product</h4>
              <ul className="space-y-3">
                {['Features', 'Solutions', 'Pricing', 'Integrations', 'API'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-brand-400 transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Company</h4>
              <ul className="space-y-3">
                {['About', 'Blog', 'Careers', 'Press', 'Contact'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-brand-400 transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-3">
                {['Privacy', 'Terms', 'Security', 'Cookies'].map((item) => (
                  <li key={item}>
                    <a href="#" className="hover:text-brand-400 transition-colors">{item}</a>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
            <p>© 2025 NirmanSetu Technologies Pvt. Ltd. All rights reserved.</p>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5" />
                <span>ISO 27001</span>
              </div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="w-5 h-5" />
                <span>RERA Approved</span>
              </div>
              <div className="flex items-center gap-2">
                <Briefcase className="w-5 h-5" />
                <span>GST Compliant</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
