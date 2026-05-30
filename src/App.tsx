import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Camera,
  User,
  Check,
  X,
  Sparkles,
  Zap,
  Flame,
  Trash2,
  TrendingUp,
  MessageSquare,
  Send,
  Download,
  LayoutDashboard,
  LogOut,
  Smile,
  Layers,
  Eye,
  Info,
  Calendar,
  ShieldCheck,
  Lightbulb,
  Briefcase,
  Sliders,
  Scissors,
  ArrowRight,
  Plus,
  Compass,
  ChevronRight,
  RefreshCw
} from 'lucide-react';
import {
  UserProfile,
  ScanType,
  ScanResult,
  FaceReport,
  BodyReport,
  StyleReport,
  PhotographyReport,
  DailyHabit,
  ChatMessage,
  CoachType
} from './types';
import SubscriptionModal from './components/SubscriptionModal';

// High-quality presets for fast visual showcase
const PRESET_MODELS = [
  {
    id: 'preset_face_gabriel',
    type: 'face' as ScanType,
    name: 'Gabriel (Angular Symmetry)',
    gender: 'Masculine',
    desc: 'High-contrast lighting, sharp jaw angles',
    imgUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=687&auto=format&fit=crop',
  },
  {
    id: 'preset_face_sofia',
    type: 'face' as ScanType,
    name: 'Sofia (Harmonious Dermal)',
    gender: 'Feminine',
    desc: 'Soft diffuse studio lighting, even skin texture',
    imgUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=687&auto=format&fit=crop',
  },
  {
    id: 'preset_body_alex',
    type: 'body' as ScanType,
    name: 'Alex (Athletic V-Taper)',
    gender: 'Masculine',
    desc: 'Upright shoulder grid and posture focus',
    imgUrl: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1470&auto=format&fit=crop',
  },
  {
    id: 'preset_style_dillon',
    type: 'style' as ScanType,
    name: 'Dillon (Cyber Graphite Tech)',
    gender: 'Unisex',
    desc: 'Dark drapes, heavy textures style blueprint',
    imgUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?q=80&w=720&auto=format&fit=crop',
  }
];

export default function App() {
  // System states
  const [user, setUser] = useState<UserProfile | null>(null);
  const [activeTab, setActiveTab] = useState<'scan' | 'coaches' | 'roadmap' | 'history'>('scan');
  
  // Scans and reports variables
  const [selectedScanType, setSelectedScanType] = useState<ScanType>('face');
  const [customImage, setCustomImage] = useState<string | null>(null);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('');
  const [isScanning, setIsScanning] = useState(false);
  const [scanStep, setScanStep] = useState<string>('');
  const [currentReport, setCurrentReport] = useState<ScanResult | null>(null);
  const [scanHistory, setScanHistory] = useState<ScanResult[]>([]);
  const [ageInput, setAgeInput] = useState<number>(22);
  const [skinConcern, setSkinConcern] = useState<string>('Minor dryness on chin');
  const [fitnessGoal, setFitnessGoal] = useState<string>('Lean muscle gain');
  const [isGuidanceOnly, setIsGuidanceOnly] = useState<boolean>(false);

  // Interactive slider on features landing page
  const [sliderPosition, setSliderPosition] = useState(50);
  const sliderRef = useRef<HTMLDivElement>(null);

  // Auth modalities
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Sub modality
  const [isSubOpen, setIsSubOpen] = useState(false);

  // Chat engine states
  const [activeCoach, setActiveCoach] = useState<CoachType>('looksmax');
  const [chatMessages, setChatMessages] = useState<Record<CoachType, ChatMessage[]>>({
    looksmax: [
      { id: '1', sender: 'assistant', text: 'Welcome. I am your elite Humansthetics Looksmaxxing Advisor. Send your facial structure results or ask about hairstyles, jawline geometry, and clean grooming discipline.', timestamp: new Date().toLocaleTimeString() }
    ],
    fitness: [
      { id: '1', sender: 'assistant', text: 'Ultimate Aesthetic Physique Coach activated. Let us structure your weekly calorie budgets and compound lifts to craft a clean V-Taper.', timestamp: new Date().toLocaleTimeString() }
    ],
    fashion: [
      { id: '1', sender: 'assistant', text: 'Style and Wardrobe Director on deck. Let us build your cohesive drapes based on your tone, height, and personal design aesthetics.', timestamp: new Date().toLocaleTimeString() }
    ],
    skincare: [
      { id: '1', sender: 'assistant', text: 'Skin specialist online. Let us strip away overhyped cosmetic products and target absolute skin moisture barrier strength.', timestamp: new Date().toLocaleTimeString() }
    ],
    motivation: [
      { id: '1', sender: 'assistant', text: 'Discipline and high-performance mentor active. Motivation is volatile, habits are permanent. Keep your 30-day streak immortal.', timestamp: new Date().toLocaleTimeString() }
    ]
  });
  const [userInputMessage, setUserInputMessage] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);

  // Habit trackers (localStorage persisted logic)
  const defaultHabits: DailyHabit[] = [
    { id: 'h1', name: 'Ceramide Morning Skin Cleanse', category: 'skincare', completed: false, streak: 3 },
    { id: 'h2', name: '3.6 Liters Spring Mineral Water', category: 'hydration', completed: false, streak: 5 },
    { id: 'h3', name: 'Tension Release Mewing Hold (20 mins)', category: 'grooming', completed: false, streak: 2 },
    { id: 'h4', name: 'High-Velocity Compound Resistance Training', category: 'workout', completed: false, streak: 4 },
    { id: 'h5', name: 'Optimal Cortisol 8-Hour Sleep Sync', category: 'confidence', completed: false, streak: 12 },
  ];
  const [habitList, setHabitList] = useState<DailyHabit[]>(defaultHabits);

  // Fetch scan history whenever user changes
  useEffect(() => {
    if (user) {
      fetchScanHistory();
    }
  }, [user]);

  const fetchScanHistory = async () => {
    if (!user) return;
    try {
      const res = await fetch(`/api/scans/${user.id}`);
      if (res.ok) {
        const data = await res.json();
        setScanHistory(data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Quick Preset Selection helper
  const handleSelectPreset = (id: string) => {
    setSelectedPresetId(id);
    setCustomImage(null);
  };

  // Convert uploaded file to base64
  const handleImageUploaded = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCustomImage(reader.result as string);
        setSelectedPresetId('');
      };
      reader.readAsDataURL(file);
    }
  };

  // Run Face, Body, Style, Photography Analysis Pipeline
  const runVisualScanEngine = async () => {
    let payloadImage = '';
    
    if (customImage) {
      payloadImage = customImage;
    } else if (selectedPresetId) {
      const p = PRESET_MODELS.find(model => model.id === selectedPresetId);
      payloadImage = p ? p.imgUrl : '';
    } else {
      alert('Please select a preset model or upload your face/body photo to start scanner.');
      return;
    }

    if (!user && scanHistory.length >= 1) {
      setIsAuthOpen(true);
      return;
    }

    setIsScanning(true);
    setScanStep('Aligning multi-vector framing ratios...');
    
    // Simulate premium visual telemetry countdown
    setTimeout(() => {
      setScanStep('Retrieving sub-clinical dermal tone density...');
      setTimeout(() => {
        setScanStep('Highlighting skeletal sagittal bone lines...');
        setTimeout(async () => {
          try {
            const apiRes = await fetch('/api/analyze', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                type: selectedScanType,
                image: payloadImage,
                userId: user?.id || 'guest_user',
                userDetails: {
                  age: ageInput,
                  skinConcern,
                  fitnessGoal,
                  guidanceOnly: isGuidanceOnly
                }
              }),
            });

            if (apiRes.ok) {
              const resObj = await apiRes.json();
              setCurrentReport(resObj);
              fetchScanHistory();
              // Auto deduct scans if free
              if (user && user.subscription === 'free') {
                setUser(prev => prev ? { ...prev, scansRemaining: Math.max(0, prev.scansRemaining - 1) } : null);
              }
            } else {
              alert('Error compiling scanning telemetry.');
            }
          } catch (err) {
            console.error('Scan error:', err);
          } finally {
            setIsScanning(false);
            setScanStep('');
          }
        }, 1200);
      }, 1000);
    }, 1000);
  };

  // Simulated login actions
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!authEmail.trim() || !authPassword.trim()) return;

    // Simulate database lookup
    const pseudoUser: UserProfile = {
      id: `usr_${Math.floor(Math.random() * 100000)}`,
      email: authEmail,
      subscription: 'free',
      scansRemaining: 3
    };
    setUser(pseudoUser);
    setIsAuthOpen(false);
  };

  // Log Out
  const handleLogout = () => {
    setUser(null);
    setCurrentReport(null);
    setScanHistory([]);
  };

  // Habit completion toggles
  const toggleHabit = (id: string) => {
    setHabitList(prevList =>
      prevList.map(h => {
        if (h.id === id) {
          const nextCompleted = !h.completed;
          return {
            ...h,
            completed: nextCompleted,
            streak: nextCompleted ? h.streak + 1 : Math.max(0, h.streak - 1)
          };
        }
        return h;
      })
    );
  };

  // Chat message submit
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInputMessage.trim()) return;

    const userMsg: ChatMessage = {
      id: `m_${Date.now()}`,
      sender: 'user',
      text: userInputMessage,
      timestamp: new Date().toLocaleTimeString()
    };

    // Update locally immediately
    setChatMessages(prev => ({
      ...prev,
      [activeCoach]: [...prev[activeCoach], userMsg]
    }));
    setUserInputMessage('');
    setIsChatTyping(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coach: activeCoach,
          messages: [...chatMessages[activeCoach], userMsg]
        })
      });

      if (response.ok) {
        const resData = await response.json();
        const serverMsg: ChatMessage = {
          id: `m_${Date.now() + 1}`,
          sender: 'assistant',
          text: resData.text,
          timestamp: new Date().toLocaleTimeString()
        };
        setChatMessages(prev => ({
          ...prev,
          [activeCoach]: [...prev[activeCoach], serverMsg]
        }));
      }
    } catch (err) {
      console.error('Chat failed:', err);
    } finally {
      setIsChatTyping(false);
    }
  };

  // Interactive slider logic
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!sliderRef.current) return;
    const rect = sliderRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
    setSliderPosition(position);
  };

  // Helper score color indicator
  const getScoreColor = (score: number) => {
    if (score >= 9) return 'text-neon-blue border-neon-blue/35 bg-neon-blue/10';
    if (score >= 8) return 'text-neon-cyan border-neon-cyan/35 bg-neon-cyan/5';
    return 'text-amber-400 border-amber-400/35 bg-amber-400/5';
  };

  const currentPresetList = PRESET_MODELS.filter(m => m.type === selectedScanType);

  return (
    <div id="humansthetics-app" className="min-h-screen bg-matte-dark text-white select-none">
      
      {/* Top Header Navigation bar */}
      <header id="app-header" className="sticky top-0 z-40 bg-zinc-950/80 backdrop-blur-md border-b border-white/5 py-4 px-6 md:px-12 flex justify-between items-center transition-all">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-neon-blue to-neon-purple p-0.5 flex items-center justify-center">
            <span className="font-display font-black text-black text-lg">H</span>
          </div>
          <div>
            <h1 className="font-display font-bold text-base tracking-wide text-white uppercase flex items-center gap-1.5 leading-none">
              Humansthetics <span className="text-[10px] bg-white/10 text-zinc-400 px-1.5 py-0.5 rounded font-mono font-medium lowercase">ai</span>
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-xs text-zinc-300 font-medium font-mono">{user.email}</span>
                <span className="text-[10px] text-zinc-500 font-medium capitalize flex items-center gap-1 bg-white/5 px-2 py-0.5 rounded mt-0.5">
                  Type: {user.subscription === 'pro' ? (
                    <span className="text-neon-blue font-bold tracking-wider">PRO Tier</span>
                  ) : (
                    <span>Free Tier ({user.scansRemaining} scans)</span>
                  )}
                </span>
              </div>
              
              {user.subscription === 'free' && (
                <button
                  id="upgrade-to-pro-pill"
                  onClick={() => setIsSubOpen(true)}
                  className="px-3.5 py-1.5 rounded-full border border-neon-cyan/30 bg-neon-cyan/15 hover:bg-neon-cyan/25 text-neon-blue text-xs font-semibold tracking-wide uppercase transition-all"
                >
                  Go Pro
                </button>
              )}

              <button
                id="header-logout-btn"
                onClick={handleLogout}
                className="p-2 rounded-lg border border-white/5 hover:border-white/15 bg-zinc-900 text-zinc-400 hover:text-white transition-all"
                title="Sign Out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button
                id="landing-signin-btn"
                onClick={() => { setIsSignUp(false); setIsAuthOpen(true); }}
                className="text-xs font-medium text-zinc-400 hover:text-white px-3 py-1.5 transition-all"
              >
                Sign In
              </button>
              <button
                id="landing-signup-btn"
                onClick={() => { setIsSignUp(true); setIsAuthOpen(true); }}
                className="px-4 py-2 rounded-xl text-xs font-bold text-black bg-white hover:bg-zinc-200 transition-all font-display uppercase tracking-wider shadow-md shadow-white/5"
              >
                Onboard Engine
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Main Container */}
      {!user && !currentReport ? (
        
        /* ----------------------------------------------------
           LANDING PAGE SECTION (HIGHLY ARTISTIC & PROPRIETARY)
           ---------------------------------------------------- */
        <main id="landing-page" className="relative pb-24 overflow-x-hidden">
          
          {/* Radiant background decor */}
          <div className="absolute top-[20%] left-[10%] w-[35rem] h-[35rem] rounded-full bg-neon-blue/10 blur-[120px] pointer-events-none" />
          <div className="absolute top-[40%] right-[10%] w-[35rem] h-[35rem] rounded-full bg-neon-purple/10 blur-[130px] pointer-events-none" />

          {/* Hero Section */}
          <section id="hero-section" className="pt-20 pb-16 px-6 md:px-12 text-center max-w-5xl mx-auto relative">
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
            >
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-white/5 text-zinc-400 text-xs font-medium tracking-wider mb-6">
                <Sparkles className="w-3.5 h-3.5 text-neon-blue animate-pulse" /> NEXT-GENERATION GLOW-UP FRAMEWORK
              </div>
              <h2 className="text-4xl md:text-7xl font-display font-medium tracking-tight leading-[1.05] text-white">
                Upgrade Your <span className="italic font-normal">Face</span>, <span className="font-bold">Body</span> & <span className="text-transparent bg-clip-text bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple font-black">Presence</span> Using AI.
              </h2>
              <p className="mt-6 text-zinc-400 text-base md:text-xl max-w-2xl mx-auto leading-relaxed">
                Unlock objective skeletal symmetry analysis, dermatological skin health scoring, physical posture, aesthetic garment pairing, and daily habits tracking. 
              </p>

              <div id="hero-cta-buttons" className="mt-10 flex flex-col sm:flex-row gap-4 justify-center items-center">
                <button
                  id="hero-start-btn"
                  onClick={() => { setIsSignUp(true); setIsAuthOpen(true); }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-bold text-black bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple hover:scale-[1.02] transition-all hover:shadow-lg hover:shadow-neon-cyan/20 flex items-center justify-center gap-2.5 uppercase tracking-wider"
                >
                  Begin AI Analysis <ArrowRight className="w-4 h-4 text-black" />
                </button>
                <button
                  id="hero-preset-btn"
                  onClick={() => {
                    // Instantly trigger preset-focused analysis modal or flow by logging them as guests
                    setUser({
                      id: 'guest_user',
                      email: 'guest@humansthetics.ai',
                      subscription: 'free',
                      scansRemaining: 2
                    });
                    setActiveTab('scan');
                  }}
                  className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm font-semibold border border-white/10 bg-zinc-900/50 hover:bg-zinc-900 transition-all text-zinc-300 hover:text-white uppercase tracking-wider"
                >
                  Try With Preset Model
                </button>
              </div>

              <div className="mt-6 flex justify-center items-center gap-6">
                <div className="flex -space-x-2">
                  <img className="w-8 h-8 rounded-full border border-zinc-950 object-cover" src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150" alt="" />
                  <img className="w-8 h-8 rounded-full border border-zinc-950 object-cover" src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150" alt="" />
                  <img className="w-8 h-8 rounded-full border border-zinc-950 object-cover" src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150" alt="" />
                </div>
                <p className="text-xs text-zinc-400 font-mono">
                  🔥 <span className="text-white font-bold">14,208+</span> upgrade plans compiled this week alone
                </p>
              </div>
            </motion.div>
          </section>

          {/* Interactive Before & After Showcase Slider */}
          <section id="transformation-showcase" className="py-12 px-6 md:px-12 max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <span className="text-xs uppercase font-semibold font-mono tracking-widest text-neon-blue">Dynamic Render Tracker</span>
              <h3 className="text-2xl md:text-3xl font-display font-medium text-white-warm mt-1.5">Unleash Your Aesthetic Potential</h3>
              <p className="text-zinc-500 text-xs md:text-sm mt-1 max-w-md mx-auto">Drag the slider horizontally to view the 90-day looksmax skin, hairline, posture, and muscle framing changes.</p>
            </div>

            <div
              id="slider-container"
              ref={sliderRef}
              onMouseMove={handleMouseMove}
              onTouchMove={(e) => {
                if (!sliderRef.current) return;
                const touch = e.touches[0];
                const rect = sliderRef.current.getBoundingClientRect();
                const x = touch.clientX - rect.left;
                const position = Math.max(0, Math.min(100, (x / rect.width) * 100));
                setSliderPosition(position);
              }}
              className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 cursor-ew-resize bg-zinc-950 shadow-2xl"
            >
              {/* After image is hidden underneath */}
              <div className="absolute inset-0 select-none">
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop"
                  className="w-full h-full object-cover grayscale-0 filter brightness-110 contrast-105"
                  alt="Aesthetic After Glow-Up"
                />
                <div className="absolute bottom-5 right-5 p-2 bg-black/60 rounded-lg text-xs border border-white/10 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-neon-cyan"></span> Day 90 Transformation
                </div>
              </div>

              {/* Before image is layered on top with clip-path */}
              <div
                className="absolute inset-0 select-none"
                style={{ clipPath: `polygon(0 0, ${sliderPosition}% 0, ${sliderPosition}% 100%, 0 100%)` }}
              >
                <img
                  src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=1200&auto=format&fit=crop"
                  className="w-full h-full object-cover grayscale brightness-75 contrast-95"
                  alt="Before State"
                />
                <div className="absolute bottom-5 left-5 p-2 bg-black/60 rounded-lg text-xs border border-white/10 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-zinc-600"></span> Base Baseline Assessment
                </div>
              </div>

              {/* Center Slider bar handle divider */}
              <div
                className="absolute top-0 bottom-0 w-1 bg-gradient-to-b from-neon-blue to-neon-purple cursor-ew-resize pointer-events-none"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-white text-black font-bold flex items-center justify-center text-xs shadow-xl border-2 border-neon-cyan">
                  ↔
                </div>
              </div>
            </div>
          </section>

          {/* Premium Core Modules Grid */}
          <section id="features-section" className="py-20 px-6 md:px-12 max-w-6xl mx-auto border-t border-white/5 mt-10">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-white/5 text-zinc-400 text-xs font-mono mb-2">
                <Layers className="w-3.5 h-3.5 text-neon-purple" /> SCIENTIFIC RIGOR meets DISCIPLINE
              </div>
              <h3 className="text-3xl md:text-5xl font-display font-medium text-white leading-tight">Master Five Key Pillars of Attractiveness</h3>
              <p className="text-zinc-400 mt-3 text-sm md:text-base max-w-lg mx-auto">Objective scanning technology combined with confidence-inducing recommendation engines, avoiding toxicity and emphasizing natural wellness.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-neon-blue/10 border border-neon-blue/20 flex items-center justify-center text-neon-blue mb-6">
                  <Camera className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">Face Symmetry & Detail Analyzer</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Calculates ratios of facial thirds, canthal tilt geometry, dermal texture variables, hairstyle sync and mandibular definition contours.
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-neon-blue font-semibold font-mono">
                  <span>9-Vector Facial Map</span> • <span>Dermal Barrier Log</span>
                </div>
              </div>

              {/* Feature 2 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-neon-purple/10 border border-neon-purple/20 flex items-center justify-center text-neon-purple mb-6">
                  <User className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">Body Transformation Engine</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Estimates skeletal frames, structural shoulder posture scores, lateral taper limits, and matches you with tailored home or gym splits.
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-neon-purple font-semibold font-mono">
                  <span>Posture Align</span> • <span>V-Taper Splitting</span>
                </div>
              </div>

              {/* Feature 3 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-neon-cyan/10 border border-neon-cyan/20 flex items-center justify-center text-neon-cyan mb-6">
                  <Sliders className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">Quiet Luxury Fashion Styling</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Optimizes dress shapes and colors based on measured skin tones and body archetypes. Curate seasonal lookbook guides with ease.
                </p>
                <div className="mt-4 flex items-center gap-1.5 text-xs text-neon-cyan font-semibold font-mono">
                  <span>Color Gamut Mapping</span> • <span>Tailored Sizing</span>
                </div>
              </div>

              {/* Feature 4 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 mb-6">
                  <Compass className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">AI Photography Coach</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Critiques posture angles, lighting quality, and background noise. Promotes high-resolution lifestyle photography rules for dating and networking profiles.
                </p>
              </div>

              {/* Feature 5 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center text-amber-500 mb-6">
                  <Calendar className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">30/90 Day Habit Discipline</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Construct streak-based daily schedules to manage morning cleansers, physical lifting, hydration metrics, and positive confidence targets.
                </p>
              </div>

              {/* Feature 6 */}
              <div className="p-8 rounded-2xl border border-white/5 bg-zinc-900/30 hover:border-white/10 transition-all glass">
                <div className="w-11 h-11 rounded-xl bg-rose-500/15 border border-rose-500/25 flex items-center justify-center text-rose-400 mb-6">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">5 Integrated Coach Personas</h4>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  Interactive real-time communication pipeline with dedicated specialists in physique, hair styling, skin protection, and positive willpower.
                </p>
              </div>
            </div>
          </section>

          {/* Pricing Sections */}
          <section id="pricing-section" className="py-20 px-6 md:px-12 max-w-4xl mx-auto border-t border-white/5 mt-10">
            <div className="text-center mb-16">
              <span className="text-xs uppercase font-mono tracking-widest text-neon-cyan">AFFORDABLE EXCELLENCE</span>
              <h3 className="text-3xl md:text-5xl font-display font-medium text-white-warm mt-2">Pick Your Path To Self-Mastery</h3>
              <p className="text-zinc-400 text-sm mt-3">Start with our free core analysis tiers. Unlock unlimited diagnostics and high-performance blueprints instantly.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {/* Free Card */}
              <div className="p-8 rounded-3xl border border-white/5 bg-zinc-900/30 flex flex-col justify-between glass">
                <div>
                  <span className="text-xs text-zinc-400 font-semibold uppercase tracking-widest bg-white/5 px-2.5 py-1 rounded">Free Baseline</span>
                  <div className="flex items-baseline gap-1 mt-6">
                    <span className="text-4xl font-display font-medium">$0</span>
                    <span className="text-sm text-zinc-500">/ forever</span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-2">Begin standard assessment scans</p>

                  <ul className="mt-8 space-y-3.5 text-xs text-zinc-400">
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Basic Face Attractiveness scores</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Initial body composition analysis</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Free 3 Daily Scans</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-emerald-400" /> Limited Coach chat access</li>
                  </ul>
                </div>
                
                <button
                  id="pricing-free-cta"
                  onClick={() => {
                    setUser({
                      id: 'guest_user',
                      email: 'guest@humansthetics.ai',
                      subscription: 'free',
                      scansRemaining: 3
                    });
                    setActiveTab('scan');
                  }}
                  className="w-full py-3.5 rounded-xl border border-white/10 hover:border-white/30 hover:bg-zinc-900 text-xs font-bold text-white transition-all uppercase tracking-wider mt-8"
                >
                  Onboard Base Tier
                </button>
              </div>

              {/* Premium Pro Card */}
              <div className="p-8 rounded-3xl border-2 border-neon-cyan bg-zinc-900/60 flex flex-col justify-between shadow-xl shadow-cyan-500/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 bg-gradient-to-l from-neon-blue to-neon-purple rounded-bl-xl text-black font-bold text-[9px] uppercase tracking-widest">
                  Highly Recommended
                </div>

                <div>
                  <span className="text-[10px] text-neon-blue font-bold uppercase tracking-widest border border-neon-blue/20 bg-neon-blue/10 px-2.5 py-1 rounded">PRO MEMBERSHIP</span>
                  <div className="flex items-baseline gap-1 mt-6">
                    <span className="text-5xl font-display font-bold text-white">$9.99</span>
                    <span className="text-sm text-zinc-400">/ month</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-2">Billed annually ($119.88 total)</p>

                  <ul className="mt-8 space-y-3.5 text-xs text-zinc-300">
                    <li className="flex items-center gap-2 font-semibold text-white"><Check className="w-4 h-4 text-neon-blue" /> UNLIMITED High-Definition scans</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-blue" /> Overlapping facial third ratios & skeletal map</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-blue" /> Skincare routine & Product Suggestion links</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-blue" /> Gym split + Home calisthenic workout splits</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-blue" /> Full 5 AI Chat Coach unlock</li>
                    <li className="flex items-center gap-2"><Check className="w-4 h-4 text-neon-blue" /> Export beautiful PDF styling blueprints</li>
                  </ul>
                </div>

                <button
                  id="pricing-pro-cta"
                  onClick={() => {
                    setIsSignUp(true);
                    setIsAuthOpen(true);
                  }}
                  className="w-full py-4 rounded-xl text-xs font-bold text-black bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple hover:opacity-90 transition-all uppercase tracking-wider mt-8 shadow-md shadow-cyan-500/20"
                >
                  Acquire Complete Access
                </button>
              </div>
            </div>
          </section>

          {/* FAQS Section */}
          <section id="faq-section" className="py-20 px-6 md:px-12 max-w-4xl mx-auto border-t border-white/5">
            <h3 className="text-2xl md:text-3xl font-display text-center text-white mb-12 font-medium">Platform FAQs</h3>
            <div className="space-y-6">
              <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5">
                <h4 className="text-sm font-semibold text-white">How does the aesthetic face scanner analyze my photo?</h4>
                <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed">
                  We use advanced Gemini Vision models server-side which cross-references key facial landmark coordinates. It calculates vertical thirds harmony, canthal tilts, jaw definition estimates, and skin tone properties completely offline without exposing raw files.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5">
                <h4 className="text-sm font-semibold text-white">Is my data secure and private?</h4>
                <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed">
                  Absolutely. We treat security as a paramount directive. Your uploaded images are used purely for immediate localized inference pipelines, never stored long-term, and never sold to third parties.
                </p>
              </div>
              <div className="p-6 rounded-2xl bg-zinc-900/40 border border-white/5">
                <h4 className="text-sm font-semibold text-white">Does Humansthetics AI promote toxic beauty ideals?</h4>
                <p className="text-xs text-zinc-400 mt-2.5 leading-relaxed">
                  No. We strictly prohibit toxic standards, aggressive clinical surgical suggestions, or body dysphoria shaming. Our recommendations focus exclusively on encouraging healthy skincare rituals, proper posture alignment, clean dietary structures, and positive lifestyle discipline.
                </p>
              </div>
            </div>
          </section>

          {/* Footer */}
          <footer className="border-t border-white/5 pt-12 pb-6 px-6 text-center text-xs text-zinc-500 max-w-5xl mx-auto">
            <div className="flex justify-center items-center gap-2 mb-4">
              <div className="w-5 h-5 rounded bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center text-black font-bold text-xs">H</div>
              <span className="font-display font-medium text-white">Humansthetics AI</span>
            </div>
            <p className="mb-2">Aesthetic & Skin Improvement Framework © 2026. All rights resolved.</p>
            <p className="text-[10px] text-zinc-650 max-w-md mx-auto">Disclaimer: Humansthetics recommendations are generated via artificial intelligence metrics. We do not provide clinical prescription, deep dermatology diagnosis, or dangerous medical solutions. Consult professionals before starting heavy training routines.</p>
          </footer>
        </main>
      ) : (
        
        /* ----------------------------------------------------
           DASHBOARD AND HUB CONTROL PANEL (LUXURY GRAPHITE)
           ---------------------------------------------------- */
        <main id="app-dashboard" className="max-w-[96rem] mx-auto p-6 md:p-12">
          
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Sidebar Navigation Controls */}
            <div className="lg:col-span-3 space-y-6">
              
              <div className="p-6 rounded-2xl border border-white/5 bg-zinc-900/60 backdrop-blur-xl">
                <div className="flex gap-3 items-center mb-6">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center text-black font-bold">
                    <User className="w-4 h-4 text-black" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono break-all">{user?.email || 'Guest User'}</h3>
                    <p className="text-[10px] text-zinc-400 mt-0.5">High Performance Tracker</p>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <button
                    id="tab-btn-scan"
                    onClick={() => setActiveTab('scan')}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all ${
                      activeTab === 'scan'
                        ? 'bg-gradient-to-r from-neon-blue/15 to-neon-purple/5 text-neon-blue border-l-2 border-neon-blue'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Camera className="w-4 h-4" /> Aesthetic Scanner
                  </button>

                  <button
                    id="tab-btn-coaches"
                    onClick={() => setActiveTab('coaches')}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all ${
                      activeTab === 'coaches'
                        ? 'bg-gradient-to-r from-neon-blue/15 to-neon-purple/5 text-neon-blue border-l-2 border-neon-blue'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" /> AI Chat Coaches
                  </button>

                  <button
                    id="tab-btn-roadmap"
                    onClick={() => setActiveTab('roadmap')}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all ${
                      activeTab === 'roadmap'
                        ? 'bg-gradient-to-r from-neon-blue/15 to-neon-purple/5 text-neon-blue border-l-2 border-neon-blue'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Calendar className="w-4 h-4" /> Discipline Roadmap
                  </button>

                  <button
                    id="tab-btn-history"
                    onClick={() => setActiveTab('history')}
                    className={`w-full py-3 px-4 rounded-xl text-xs font-semibold uppercase tracking-wider flex items-center gap-3 transition-all ${
                      activeTab === 'history'
                        ? 'bg-gradient-to-r from-neon-blue/15 to-neon-purple/5 text-neon-blue border-l-2 border-neon-blue'
                        : 'text-zinc-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <RefreshCw className="w-4 h-4" /> My Glow-Up Logs ({scanHistory.length})
                  </button>
                </div>
              </div>

              {/* Status statistics panel */}
              <div className="p-6 rounded-2xl border border-white/5 bg-zinc-900/30">
                <h4 className="text-[10px] uppercase tracking-wider font-bold text-zinc-500 mb-3">INTELLIGENCE OVERVIEW</h4>
                <div className="space-y-4">
                  {isGuidanceOnly ? (
                    <>
                      <div>
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400 mb-1.5">
                          <span>Routine Style Focus</span>
                          <span className="text-neon-purple font-bold">Holistic Guide</span>
                        </div>
                        <p className="text-[10px] text-zinc-550 leading-relaxed font-sans">
                          Symmetry scoring is suppressed. Focus is centered on skin health protection, dietary routines, clothing pairings and high performance exercise.
                        </p>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400 mb-1.5">
                          <span>Wellness Index</span>
                          <span className="text-emerald-400 font-bold">Active Tracker</span>
                        </div>
                        <p className="text-[10px] text-zinc-550 leading-relaxed font-sans">
                          Habit progress lists are integrated to establish non-surgical aesthetic confidence safely.
                        </p>
                      </div>
                    </>
                  ) : (
                    <>
                      <div>
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400 mb-1">
                          <span>Facial Harmony Potential</span>
                          <span className="text-neon-blue font-bold">92%</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                          <div className="h-full bg-neon-blue transition-all duration-1000" style={{ width: '92%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400 mb-1">
                          <span>Dermal Barrier Health</span>
                          <span className="text-neon-purple font-bold">84%</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                          <div className="h-full bg-neon-purple transition-all duration-1000" style={{ width: '84%' }}></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between items-center text-xs font-mono text-zinc-400 mb-1">
                          <span>Overall Attractiveness Score</span>
                          <span className="text-neon-cyan font-bold">8.4 / 10</span>
                        </div>
                        <div className="w-full h-1 bg-zinc-950 rounded-full overflow-hidden">
                          <div className="h-full bg-neon-cyan transition-all duration-1000" style={{ width: '84%' }}></div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Work Content Board */}
            <div className="lg:col-span-9 space-y-8">
              
              {/* TABS CONTROLLER CONTAINER */}
              {activeTab === 'scan' && (
                <div className="space-y-8">
                  {/* Category Filter Selector Header */}
                  <div className="flex flex-wrap gap-2.5 p-1 bg-zinc-900 border border-white/5 rounded-2xl">
                    {(['face', 'body', 'style', 'photography'] as ScanType[]).map((type) => (
                      <button
                        key={type}
                        onClick={() => {
                          setSelectedScanType(type);
                          setSelectedPresetId('');
                          setCustomImage(null);
                        }}
                        className={`flex-1 min-w-[100px] py-3.5 rounded-xl text-center text-xs font-bold uppercase tracking-widest transition-all ${
                          selectedScanType === type
                            ? 'bg-gradient-to-r from-neon-blue to-neon-purple text-black font-extrabold shadow-lg'
                            : 'text-zinc-400 hover:text-white'
                        }`}
                      >
                        {type === 'style' ? 'Style Aesthetics' : type === 'face' ? 'Face Symmetry' : type === 'body' ? 'Physique Split' : 'Photography Poses'}
                      </button>
                    ))}
                  </div>

                  {/* Scan Board Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                    
                    {/* Upload / Image picker box */}
                    <div className="md:col-span-5 p-6 rounded-2xl border border-white/5 bg-zinc-900/40">
                      <h3 className="text-sm font-semibold tracking-wider text-white uppercase mb-4">
                        1. Choose Source Media
                      </h3>

                      {/* Dropzone / Upload action area */}
                      <div className="relative border-2 border-dashed border-white/10 hover:border-neon-cyan/40 bg-zinc-950/60 rounded-xl p-5 text-center transition-all min-h-[220px] flex flex-col justify-center items-center">
                        <input
                          id="file-upload-input"
                          type="file"
                          accept="image/*"
                          onChange={handleImageUploaded}
                          className="absolute inset-0 opacity-0 cursor-pointer"
                        />
                        {customImage ? (
                          <div className="relative w-full aspect-square rounded-lg overflow-hidden group">
                            <img src={customImage} className="w-full h-full object-cover" alt="Custom upload" />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-xs uppercase text-zinc-300 font-semibold">
                              Click to Replace Photo
                            </div>
                          </div>
                        ) : selectedPresetId ? (
                          <div className="relative w-full aspect-square rounded-lg overflow-hidden group">
                            <img
                              src={PRESET_MODELS.find(m => m.id === selectedPresetId)?.imgUrl}
                              className="w-full h-full object-cover"
                              alt="Preset upload"
                            />
                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-all flex items-center justify-center text-xs uppercase text-zinc-300 font-semibold">
                              Click to Replace Photo
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center">
                            <div className="w-12 h-12 rounded-full border border-white/10 flex items-center justify-center text-zinc-400 mb-3 bg-zinc-900">
                              <Camera className="w-6 h-6" />
                            </div>
                            <p className="text-xs text-zinc-300 font-medium">Drag & Drop or click to Upload image</p>
                            <p className="text-[10px] text-zinc-500 mt-1">High-def Face / Body image (JPEG, PNG)</p>
                          </div>
                        )}
                      </div>

                      {/* Presets library showcase wrapper */}
                      <div className="mt-6">
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Fast-Loading Presets for Demonstration</span>
                        <div className="grid grid-cols-2 gap-3 mt-2.5">
                          {currentPresetList.map((preset) => (
                            <button
                              key={preset.id}
                              onClick={() => handleSelectPreset(preset.id)}
                              className={`p-2 rounded-xl border text-left transition-all bg-zinc-950 flex gap-2 items-center ${
                                selectedPresetId === preset.id
                                  ? 'border-neon-blue shadow-md'
                                  : 'border-white/5 hover:border-white/15'
                              }`}
                            >
                              <img src={preset.imgUrl} className="w-8 h-8 rounded-lg object-cover" alt="" />
                              <div className="min-w-0">
                                <h4 className="text-[10px] font-bold text-white truncate">{preset.name}</h4>
                                <p className="text-[9px] text-zinc-500 truncate">{preset.gender}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Detail inputs parameters configuration block */}
                      <div className="mt-6 border-t border-white/5 pt-6 space-y-4">
                        <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider">Configure Metatags for AI Coach</span>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-bold mb-1">Your Age</label>
                            <input
                              type="number"
                              min={14}
                              max={100}
                              value={ageInput}
                              onChange={(e) => setAgeInput(parseInt(e.target.value) || 22)}
                              className="w-full text-xs font-medium px-4 py-3 rounded-lg border border-white/5 bg-zinc-950 focus:border-neon-blue focus:outline-none"
                            />
                          </div>

                          <div>
                            <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-bold mb-1">Aesthetic Focus</label>
                            <span className="w-full text-xs font-mono font-bold uppercase tracking-wider px-4 py-3.5 block rounded-lg border border-white/5 bg-zinc-950 text-indigo-400">
                              {selectedScanType}
                            </span>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-bold mb-1">Skin Concern or Physique target</label>
                          <input
                            type="text"
                            value={selectedScanType === 'face' ? skinConcern : fitnessGoal}
                            onChange={(e) => selectedScanType === 'face' ? setSkinConcern(e.target.value) : setFitnessGoal(e.target.value)}
                            className="w-full text-xs px-4 py-3 rounded-lg border border-white/5 bg-zinc-950 focus:border-neon-blue focus:outline-none"
                          />
                        </div>

                        <div>
                          <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-bold mb-1.5">Analysis Guidance Style</label>
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setIsGuidanceOnly(false)}
                              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                                !isGuidanceOnly
                                  ? 'border-neon-blue bg-neon-blue/5 text-white'
                                  : 'border-white/5 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              <div className="text-[10px] uppercase tracking-wide font-bold flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${!isGuidanceOnly ? 'bg-neon-blue animate-pulse' : 'bg-transparent border border-zinc-500'}`} />
                                RATING MODE
                              </div>
                              <p className="text-[9px] leading-snug mt-1 opacity-70 font-sans">Includes 1-10 scores, harmony numbers, and tilts.</p>
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsGuidanceOnly(true)}
                              className={`p-2.5 rounded-xl border text-left cursor-pointer transition-all ${
                                isGuidanceOnly
                                  ? 'border-neon-purple bg-neon-purple/5 text-white'
                                  : 'border-white/5 bg-zinc-950 text-zinc-400 hover:text-zinc-200'
                              }`}
                            >
                              <div className="text-[10px] uppercase tracking-wide font-bold flex items-center gap-1.5">
                                <span className={`w-1.5 h-1.5 rounded-full ${isGuidanceOnly ? 'bg-neon-purple animate-pulse' : 'bg-transparent border border-zinc-500'}`} />
                                GUIDE ONLY
                              </div>
                              <p className="text-[9px] leading-snug mt-1 opacity-70 font-sans">Bypasses numerical ratings, lists routines & products.</p>
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Scan trigger button */}
                      <button
                        id="dashboard-start-scan-btn"
                        onClick={runVisualScanEngine}
                        disabled={isScanning}
                        className="w-full py-4 mt-6 rounded-xl font-bold text-black bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple hover:scale-[1.01] transition-all flex items-center justify-center gap-2.5 shadow-md shadow-cyan-500/10 uppercase tracking-widest text-xs"
                      >
                        {isScanning ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin text-black" /> Processing Telemetry...
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 fill-current text-black" /> Run Scanner Pipeline
                          </>
                        )}
                      </button>

                    </div>

                    {/* Middle Telemetry Scanner & Active report view */}
                    <div className="md:col-span-7">
                      
                      <AnimatePresence mode="wait">
                        {isScanning ? (
                          <motion.div
                            key="scanning-card"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="p-10 rounded-2xl border border-white/5 bg-zinc-900/30 flex flex-col items-center justify-center text-center min-h-[450px]"
                          >
                            <div className="relative w-40 h-40 rounded-full border border-neon-cyan/20 flex items-center justify-center mb-8">
                              {/* Pulsing ring */}
                              <div className="absolute inset-0 rounded-full border-2 border-neon-cyan border-t-transparent animate-spin duration-1000" />
                              <div className="absolute inset-3 rounded-full border border-neon-purple/40 border-b-transparent animate-spin duration-[3000ms] reverse" />
                              <Camera className="w-12 h-12 text-neon-blue animate-pulse" />
                            </div>

                            <h3 className="text-xl font-mono text-white animate-pulse">Scanning Blueprint</h3>
                            <p className="text-xs text-zinc-500 font-semibold font-mono uppercase tracking-widest mt-1.5 text-neon-blue">
                              {scanStep}
                            </p>

                            <div className="w-48 h-1 bg-zinc-950 rounded-full mt-6 overflow-hidden">
                              <div className="h-full bg-gradient-to-r from-neon-blue via-neon-cyan to-neon-purple w-2/3 animate-ping" />
                            </div>
                          </motion.div>
                        ) : currentReport ? (
                          <motion.div
                            key="report-card"
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0 }}
                            className="p-6 md:p-8 rounded-2xl border border-white/5 bg-zinc-900/60 "
                          >
                            {/* Report Header */}
                            <div className="flex justify-between items-start border-b border-white/5 pb-5">
                              <div>
                                <span className="text-[9px] uppercase font-mono tracking-widest text-zinc-500">Scan ID: {currentReport.id}</span>
                                <h3 className="text-2xl font-display font-medium text-white capitalize">{currentReport.type === 'face' ? 'Face symmetry' : currentReport.type === 'body' ? 'Physique splits' : currentReport.type} Results</h3>
                                <p className="text-xs text-zinc-400 mt-1">Compiled: {new Date(currentReport.createdAt).toLocaleDateString()}</p>
                              </div>
                              <div className="flex gap-2">
                                <button
                                  id="report-print-btn"
                                  onClick={() => window.print()}
                                  className="p-2.5 rounded-lg border border-white/10 hover:border-white/30 bg-zinc-900 text-zinc-400 hover:text-white transition-all"
                                  title="Export Report PDF"
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                                <button
                                  id="report-close-btn"
                                  onClick={() => setCurrentReport(null)}
                                  className="p-2.5 rounded-lg border border-white/10 hover:border-white/30 bg-zinc-900 text-zinc-400 hover:text-white transition-all"
                                  title="Close results"
                                >
                                  <X className="w-4 h-4" />
                                </button>
                              </div>
                            </div>

                            {/* Attractiveness / Metric Highlights */}
                            {currentReport.guidanceOnly ? (
                              <div className="mt-6 p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/10 text-left flex gap-4 items-center">
                                <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 font-bold shrink-0">
                                  🌱
                                </div>
                                <div className="space-y-1">
                                  <span className="text-[9px] uppercase tracking-wider font-bold text-emerald-400 font-mono">Personal Guidance Mode Active</span>
                                  <h4 className="text-sm font-semibold text-white mt-0.5">Numerical Ratings & Scores Suppressed</h4>
                                  <p className="text-[11px] text-zinc-400 leading-relaxed font-sans mt-0.5">Symmetry percentages and facial ratings are bypassed. Explore the curated daily routines, target product recommendations with active lookups, clothing pairings, and habit checklist schedules below to support your natural progress.</p>
                                </div>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                                <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                  <span className="text-[10px] uppercase font-mono text-zinc-500">Aesthetic Score</span>
                                  <div className="text-3xl font-display font-bold text-white mt-1.5">{currentReport.score}</div>
                                  <span className="text-[9px] text-neon-blue uppercase mt-1 block">Level: Elite</span>
                                </div>
                                
                                {currentReport.type === 'face' && (
                                  <>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Harmony Ratio</span>
                                      <div className="text-3xl font-display font-bold text-neutral-200 mt-1.5">{(currentReport as FaceReport).facialHarmony}</div>
                                      <span className="text-[9px] text-zinc-500 uppercase mt-1 block">91% potential</span>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Confidence Rating</span>
                                      <div className="text-3xl font-display font-bold text-neutral-200 mt-1.5">{(currentReport as FaceReport).confidenceScore}</div>
                                      <span className="text-[9px] text-emerald-400 uppercase mt-1 block">Optimal range</span>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Social Media Rating</span>
                                      <div className="text-3xl font-display font-bold text-neutral-200 mt-1.5">{(currentReport as FaceReport).socialMediaScore}</div>
                                      <span className="text-[9px] text-neon-purple uppercase mt-1 block">Highly photogenic</span>
                                    </div>
                                  </>
                                )}

                                {currentReport.type === 'body' && (
                                  <>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Body Fat %</span>
                                      <div className="text-3xl font-display font-bold text-neutral-200 mt-1.5">{(currentReport as BodyReport).bodyFatPct}%</div>
                                      <span className="text-[9px] text-emerald-400 uppercase mt-1 block">Lean athletic</span>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Postural Grid</span>
                                      <div className="text-sm font-bold text-neutral-200 mt-[14px]">{(currentReport as BodyReport).postureScore}</div>
                                      <span className="text-[9px] text-zinc-550 uppercase mt-1 block">Sagittal alignment</span>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">V-Taper Index</span>
                                      <div className="text-[11px] font-bold text-neutral-200 mt-3 truncate">{(currentReport as BodyReport).vTaperPotential}</div>
                                      <span className="text-[9px] text-neon-purple uppercase mt-1 block">High lat insertions</span>
                                    </div>
                                  </>
                                )}

                                {currentReport.type === 'style' && (
                                  <>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Body Type Framework</span>
                                      <div className="text-sm font-bold text-neutral-200 mt-3">{(currentReport as StyleReport).bodyType}</div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Theme Atmosphere</span>
                                      <div className="text-xs font-bold text-neutral-200 mt-3 font-mono">{(currentReport as StyleReport).styleBoardTheme}</div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Skin Tone Match</span>
                                      <div className="flex gap-1 items-center justify-center mt-3">
                                        {(currentReport as StyleReport).skinTonePalette?.map((c, i) => (
                                          <div key={i} className="w-3.5 h-3.5 rounded-full border border-white/20" style={{ backgroundColor: c }} title={c} />
                                        ))}
                                      </div>
                                    </div>
                                  </>
                                )}

                                {currentReport.type === 'photography' && (
                                  <>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Instagram Vibe</span>
                                      <div className="text-3xl font-display font-semibold text-neutral-200 mt-2">{(currentReport as PhotographyReport).instagramFeedScore}</div>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 text-center col-span-2">
                                      <span className="text-[10px] uppercase font-mono text-zinc-500">Posing Technique focus</span>
                                      <div className="text-[11px] text-neutral-400 mt-2 text-left">
                                        {(currentReport as PhotographyReport).posingCoaching?.slice(0,2).map((item, idx) => (
                                          <div key={idx} className="truncate">• {item}</div>
                                        ))}
                                      </div>
                                    </div>
                                  </>
                                )}
                              </div>
                            )}

                            {/* Section breakdown metrics */}
                            <div className="mt-8 space-y-6">
                              
                              {/* 1. Custom content parsing for Face Analysis */}
                              {currentReport.type === 'face' && (
                                <div className="space-y-6">
                                  <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-2.5">Facial Landmark Feedback</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                                      {Object.entries((currentReport as FaceReport).metrics || {}).map(([key, value]) => (
                                        <div key={key} className="p-3 bg-zinc-950 border border-white/5 rounded-xl text-xs">
                                          <span className="text-[10px] capitalize text-neon-blue font-mono font-bold">{key.replace(/([A-Z])/g, ' $1')}</span>
                                          <p className="text-zinc-300 mt-1 font-sans">{value}</p>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="border-t border-white/5 pt-6">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-3.5">Personalized Grooming & Lifestyle Blueprint</h4>
                                    
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                      <div className="p-4 rounded-xl bg-zinc-950 border border-white/5">
                                        <span className="text-[10px] font-bold text-neon-purple uppercase font-mono">Precision Grooming Suggestions</span>
                                        <div className="space-y-2.5 mt-2.5 text-xs text-zinc-300">
                                          <div><strong>Recommended Haircut:</strong> {(currentReport as FaceReport).recommendations?.grooming?.hairstyle}</div>
                                          <div><strong>Beard Sync:</strong> {(currentReport as FaceReport).recommendations?.grooming?.beardStyle}</div>
                                          <div><strong>Eyebrows definition:</strong> {(currentReport as FaceReport).recommendations?.grooming?.eyebrowGrooming}</div>
                                        </div>
                                      </div>

                                      <div className="p-4 rounded-xl bg-zinc-950 border border-white/5">
                                        <span className="text-[10px] font-bold text-neon-cyan uppercase font-mono">Facial Hydration & Wellness</span>
                                        <div className="space-y-2.5 mt-2.5 text-xs text-zinc-300">
                                          <div>• {(currentReport as FaceReport).recommendations?.lifestyle?.sleepSchedule}</div>
                                          <div>• {(currentReport as FaceReport).recommendations?.lifestyle?.dietFixes}</div>
                                          <div>• {(currentReport as FaceReport).recommendations?.lifestyle?.facialFatTips}</div>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Skincare routines */}
                                  <div className="border-t border-white/5 pt-6">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-4">Aesthetic Skin Moisture Barrier Routine</h4>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                      <div>
                                        <span className="text-xs text-amber-400 font-semibold uppercase tracking-wider bg-amber-400/5 px-2 py-0.5 rounded font-mono">AM Morning Protocol</span>
                                        <div className="space-y-3 mt-3">
                                          {(currentReport as FaceReport).recommendations?.skincare?.morning?.map((step, i) => (
                                            <div key={i} className="text-xs p-3 bg-zinc-950 border border-white/5 rounded-lg">
                                              <div className="font-semibold text-white">{step.name} — <span className="text-zinc-400 font-mono text-[10px]">{step.productType}</span></div>
                                              <p className="text-[10px] text-zinc-550 mt-1">{step.purpose}</p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>

                                      <div>
                                        <span className="text-xs text-indigo-400 font-semibold uppercase tracking-wider bg-indigo-400/5 px-2 py-0.5 rounded font-mono">PM Night Restorative Protocol</span>
                                        <div className="space-y-3 mt-3">
                                          {(currentReport as FaceReport).recommendations?.skincare?.evening?.map((step, i) => (
                                            <div key={i} className="text-xs p-3 bg-zinc-950 border border-white/5 rounded-lg">
                                              <div className="font-semibold text-white">{step.name} — <span className="text-zinc-400 font-mono text-[10px]">{step.productType}</span></div>
                                              <p className="text-[10px] text-zinc-550 mt-1">{step.purpose}</p>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 2. Custom content parsing for Body physique split */}
                              {currentReport.type === 'body' && (
                                <div className="space-y-6">
                                  <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-3.5">Caloric Budget & Protein Sizing</h4>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                      <div className="p-3.5 bg-zinc-950 border border-white/5 rounded-xl text-center">
                                        <span className="text-[9px] uppercase font-mono text-zinc-500">Daily Calories Target</span>
                                        <div className="text-lg font-bold text-white mt-1">{(currentReport as BodyReport).nutrition?.dailyCalories} kcal</div>
                                      </div>
                                      <div className="p-3.5 bg-zinc-950 border border-white/5 rounded-xl text-center">
                                        <span className="text-[9px] uppercase font-mono text-zinc-500 font-bold text-neon-blue">Protein intake</span>
                                        <div className="text-lg font-bold text-white mt-1">{(currentReport as BodyReport).nutrition?.proteinGrams}g</div>
                                      </div>
                                      <div className="p-3.5 bg-zinc-950 border border-white/5 rounded-xl text-center">
                                        <span className="text-[9px] uppercase font-mono text-zinc-500">Carbs limit</span>
                                        <div className="text-lg font-bold text-white mt-1">{(currentReport as BodyReport).nutrition?.carbGrams}g</div>
                                      </div>
                                      <div className="p-3.5 bg-zinc-950 border border-white/5 rounded-xl text-center">
                                        <span className="text-[9px] uppercase font-mono text-zinc-500 font-bold text-neon-purple">Essential Fats</span>
                                        <div className="text-lg font-bold text-white mt-1">{(currentReport as BodyReport).nutrition?.fatGrams}g</div>
                                      </div>
                                    </div>
                                    <div className="mt-3.5 text-xs text-zinc-300 p-3 bg-neon-cyan/5 border border-neon-cyan/20 rounded-xl">
                                      🧠 <strong>Physique Coaching Insight:</strong> {(currentReport as BodyReport).nutrition?.bulkingOrCuttingAdvice}
                                    </div>
                                  </div>

                                  <div className="border-t border-white/5 pt-6">
                                    <div className="flex justify-between items-center mb-4">
                                      <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono">Custom Target Gym Workout split</h4>
                                      <span className="text-[10px] text-zinc-500 font-mono">Gym Split Intensity: {(currentReport as BodyReport).gymLevel}</span>
                                    </div>

                                    <div className="space-y-4">
                                      {(currentReport as BodyReport).workoutPlan?.gymSplit?.map((day, i) => (
                                        <div key={i} className="p-4 bg-zinc-950 border border-white/5 rounded-2xl">
                                          <div className="flex justify-between items-center mb-3">
                                            <span className="text-xs font-bold text-neon-purple font-mono uppercase">{day.day}</span>
                                            <span className="text-[10px] bg-white/5 text-zinc-400 px-2 py-0.5 rounded">{day.focus}</span>
                                          </div>
                                          <div className="space-y-2">
                                            {day.exercises?.map((ex, exidx) => (
                                              <div key={exidx} className="flex justify-between items-center text-xs border-b border-white/5 pb-2 last:border-b-0">
                                                <div>
                                                  <span className="font-semibold text-white">{ex.name}</span>
                                                  <p className="text-[10px] text-zinc-500">Coach Tip: {ex.coachTip}</p>
                                                </div>
                                                <div className="font-mono text-[10px] bg-white/5 text-neutral-300 px-2.5 py-1 rounded-md font-bold">
                                                  {ex.sets} sets x {ex.reps}
                                                </div>
                                              </div>
                                            ))}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 3. Style report upgrades lookbook styling */}
                              {currentReport.type === 'style' && (
                                <div className="space-y-6">
                                  <div>
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-3.5">Styling Recommendations lookbooks</h4>
                                    <div className="grid grid-cols-1 gap-4">
                                      {(currentReport as StyleReport).wardrobeUpgrades?.map((outfit, i) => (
                                        <div key={i} className="p-4 rounded-xl bg-zinc-950 border border-white/5">
                                          <div className="flex justify-between items-center mb-2.5">
                                            <span className="text-xs font-bold text-white font-mono">{outfit.styleName}</span>
                                            <span className="text-[9px] bg-neon-cyan/10 border border-neon-cyan/20 text-neon-blue px-2 py-0.5 rounded font-mono uppercase font-bold">Vibe Atmosphere: {outfit.vibe}</span>
                                          </div>
                                          <p className="text-xs text-zinc-400 leading-relaxed">{outfit.description}</p>
                                          
                                          <div className="mt-3 text-xs">
                                            <strong className="text-zinc-300">Upgrade Essentials:</strong>
                                            <div className="flex flex-wrap gap-2 mt-1.5">
                                              {outfit.keyItems?.map((item, idx) => (
                                                <span key={idx} className="px-2.5 py-1 text-[10px] bg-white/5 hover:bg-white/10 text-neutral-300 font-medium rounded-lg">
                                                  🏷️ {item}
                                                </span>
                                              ))}
                                            </div>
                                          </div>

                                          <div className="mt-4 text-xs p-2 rounded bg-zinc-900 border border-white/5 text-zinc-400">
                                            💡 Layering Rule: {outfit.layeringTip}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  <div className="border-t border-white/5 pt-6 grid grid-cols-2 gap-4 text-xs">
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/15">
                                      <span className="font-mono text-xs font-bold text-neon-purple uppercase">Recommended Hair & Beard match</span>
                                      <ul className="space-y-1.5 mt-2.5 text-zinc-300">
                                        {(currentReport as StyleReport).hairstylesRecommended?.map((hair, i) => (
                                          <li key={i}>• {hair}</li>
                                        ))}
                                      </ul>
                                    </div>
                                    <div className="p-4 rounded-xl bg-zinc-950 border border-white/15">
                                      <span className="font-mono text-xs font-bold text-neon-cyan uppercase">Accessories & Signet ring elements</span>
                                      <ul className="space-y-1.5 mt-2.5 text-zinc-300">
                                        {(currentReport as StyleReport).accessories?.map((acc, i) => (
                                          <li key={i}>• {acc}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 4. Photography coaching details */}
                              {currentReport.type === 'photography' && (
                                <div className="space-y-6">
                                  <div className="p-4 bg-zinc-950 border border-white/5 rounded-xl space-y-3.5">
                                    <div className="text-xs">
                                      <strong className="text-neon-cyan block font-mono text-[10px] uppercase mb-1">Visual Lighting Analysis</strong>
                                      <p className="text-zinc-300 leading-relaxed font-sans">{(currentReport as PhotographyReport).lightingAnalysis}</p>
                                    </div>
                                    <div className="text-xs">
                                      <strong className="text-neon-purple block font-mono text-[10px] uppercase mb-1">Optical camera Angles feedback</strong>
                                      <p className="text-zinc-300 leading-relaxed font-sans">{(currentReport as PhotographyReport).cameraAnglesFeedback}</p>
                                    </div>
                                  </div>

                                  <div className="border-t border-white/5 pt-6">
                                    <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-400 font-mono mb-2.5">Instant Viral Shorts/Reels Formatting Map</h4>
                                    <div className="space-y-3">
                                      {(currentReport as PhotographyReport).viralContentIdeas?.map((idea, i) => (
                                        <div key={i} className="p-3.5 bg-zinc-950 border border-white/5 rounded-xl text-xs space-y-1.5">
                                          <div className="font-semibold text-white">Hook Title: "{idea.hook}"</div>
                                          <div className="text-[10px] text-neon-blue font-mono">Format Style: {idea.format}</div>
                                          <div className="text-zinc-450 italic mt-1 font-sans">Caption: "{idea.caption}"</div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* 5. Custom Product Research and Suggestions curated list */}
                              {(() => {
                                // Default fallback list of products in case recommendedProducts is null or undefined for retro-historical reports
                                const getFallbackProducts = (scanType: string) => {
                                  if (scanType === 'face') {
                                    return [
                                      { name: "CeraVe Hydrating Facial Cleanser", category: "Skincare Cleanse", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Preserves natural skin moisture barrier locks during overnight recovery.", searchQuery: "CeraVe Hydrating Facial Cleanser" },
                                      { name: "The Ordinary Niacinamide 10% + Zinc 1%", category: "Active Barrier Serum", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Controls sebum shine and clears sub-clinical blemishes efficiently.", searchQuery: "The Ordinary Niacinamide 10% Zinc 1%" },
                                      { name: "Paula's Choice 2% BHA Liquid Exfoliant", category: "Chemical Exfoliation", tier: "Premium / Advanced", priceRange: "$$", whyRecommended: "Clears deep-pore sebum blockages, enhancing lookbook cheek contours.", searchQuery: "Paulas Choice 2 BHA Liquid Exfoliant" }
                                    ];
                                  } else if (scanType === 'body') {
                                    return [
                                      { name: "Optimum Nutrition Gold Standard Whey", category: "Supplements", tier: "Essential / Core", priceRange: "$$", whyRecommended: "Fast-absorbing protein to feed and restore broken down muscle fibers.", searchQuery: "Optimum Nutrition Gold Standard Whey" },
                                      { name: "Premium Fabric Resistance Loops Set", category: "Muscle Activation Gear", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Perfect for loading lateral shoulder caps and corrective postural cuff groups anywhere.", searchQuery: "Premium Fabric Resistance Loops Set" },
                                      { name: "Ergonomic Posture Corrector Harness", category: "Structural Alignment", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Pulls scaly shoulder joints back to counteract slumping from screen work.", searchQuery: "Ergonomic Posture Corrector Guard" }
                                    ];
                                  } else if (scanType === 'style') {
                                    return [
                                      { name: "Heavyweight Drop-Shoulder Boxy Tee (280GSM)", category: "Wardrobe Essentials", tier: "Essential / Core", priceRange: "$$", whyRecommended: "Structured knit collars and drop shoulders make upper-torsos appear broader and more athletic.", searchQuery: "Heavyweight Drop Shoulder Boxy Tee 280GSM" },
                                      { name: "Minimalist White Leather Clean Court Sneakers", category: "Footwear Essentials", tier: "Premium / Advanced", priceRange: "$$", whyRecommended: "Zero-logo design that perfectly bridges raw selvedge denim, joggers, or drawstring pleated trousers.", searchQuery: "Minimalist White Leather Sneakers" },
                                      { name: "Matte Silver Brushed Signet Ring", category: "Accessory Essentials", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Adds immediate metallic contrast and depth to outfit flatlays with premium matte finishes.", searchQuery: "Matte Silver Brushed Signet Ring" }
                                    ];
                                  } else {
                                    return [
                                      { name: "62-inch Professional Stable Camera Tripod with Bluetooth Shutter", category: "Photography Gear", tier: "Essential / Core", priceRange: "$$", whyRecommended: "Completely avoids standard wide-angle nose distortion by enabling step-back framing.", searchQuery: "62 inch Professional Camera Tripod with Bluetooth Shutter" },
                                      { name: "10-inch Selfie LED Ring Light with Desk Stand", category: "Studio Lighting", tier: "Affordable / Entry", priceRange: "$", whyRecommended: "Casts perfectly balanced, halo-free fill hydration highlights across your orbital lines.", searchQuery: "10 inch Selfie LED Ring Light WITH stand" },
                                      { name: "Studio Portrait Softbox Light Diffuser Kit", category: "Pro Studio Gear", tier: "Premium / Advanced", priceRange: "$$$", whyRecommended: "Accurately replicates natural skylight window gradients to carve out deep jawline shadows.", searchQuery: "Studio Portrait Softbox Light Diffuser" }
                                    ];
                                  }
                                };

                                const products = currentReport.recommendedProducts && currentReport.recommendedProducts.length > 0
                                  ? currentReport.recommendedProducts
                                  : getFallbackProducts(currentReport.type);

                                return (
                                  <div className="border-t border-white/5 pt-6 mt-6">
                                    <div className="flex flex-col sm:flex-row justify-between sm:items-center mb-4 gap-2">
                                      <div>
                                        <span className="text-[9px] font-mono font-bold uppercase tracking-widest text-[#a78bfa] block">E-COMMERCE INTEGRATION PROTOCOL</span>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-300 font-mono">Curated Product Suggestions & Research Lookup</h4>
                                      </div>
                                      <span className="text-[10px] text-zinc-500 font-mono">🛒 Instant Google & Amazon Links</span>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                      {products.map((product: any, idx: number) => {
                                        const amazonUrl = `https://www.amazon.com/s?k=${encodeURIComponent(product.searchQuery)}`;
                                        const googleUrl = `https://www.google.com/search?q=${encodeURIComponent(product.searchQuery + " price buy reviews")}`;
                                        
                                        return (
                                          <div key={idx} className="p-4 rounded-xl bg-zinc-950 border border-white/5 hover:border-white/10 transition-all flex flex-col justify-between">
                                            <div>
                                              <div className="flex justify-between items-start gap-1.5">
                                                <span className="text-[9px] tracking-wide font-mono uppercase bg-zinc-900 px-2 py-0.5 rounded text-zinc-400 font-bold">
                                                  {product.category || "Recommendation"}
                                                </span>
                                                <div className="flex gap-1 shrink-0">
                                                  <span className="text-[8px] bg-indigo-950/40 text-indigo-300 px-1.5 py-0.5 rounded font-mono font-semibold">
                                                    {product.tier}
                                                  </span>
                                                  <span className="text-[8px] bg-emerald-950/40 text-emerald-400 px-1.5 py-0.5 rounded font-mono font-bold">
                                                    {product.priceRange}
                                                  </span>
                                                </div>
                                              </div>

                                              <h5 className="text-xs font-bold text-white mt-2.5 font-sans leading-tight">
                                                {product.name}
                                              </h5>
                                              
                                              <p className="text-[10px] text-zinc-400 leading-relaxed font-sans mt-2 opacity-90">
                                                💡 <strong className="text-zinc-350 font-normal">Why:</strong> {product.whyRecommended}
                                              </p>
                                            </div>

                                            <div className="mt-4 pt-3 border-t border-white/5 grid grid-cols-2 gap-2">
                                              <a
                                                href={amazonUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-amber-500/15 hover:border-amber-500/40 text-center text-[10px] font-bold text-amber-400 hover:text-amber-300 font-mono flex items-center justify-center gap-1 transition-all no-underline cursor-pointer"
                                              >
                                                Shop Amazon
                                              </a>
                                              <a
                                                href={googleUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="py-1.5 rounded bg-zinc-900 hover:bg-zinc-800 border border-indigo-500/15 hover:border-indigo-500/40 text-center text-[10px] font-bold text-indigo-400 hover:text-indigo-300 font-mono flex items-center justify-center gap-1 transition-all no-underline cursor-pointer"
                                              >
                                                Price Match
                                              </a>
                                            </div>
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })()}

                              {/* Footer Action to chat */}
                              <div className="pt-6 border-t border-white/5 flex flex-col sm:flex-row gap-3 justify-between items-center bg-transparent">
                                <p className="text-xs text-zinc-400">Want custom tweaks or alternative sizing splits?</p>
                                <button
                                  onClick={() => {
                                    // Assign coach matching type
                                    if (currentReport.type === 'face') setActiveCoach('looksmax');
                                    else if (currentReport.type === 'body') setActiveCoach('fitness');
                                    else setActiveCoach('fashion');
                                    setActiveTab('coaches');
                                  }}
                                  className="py-2.5 px-5 rounded-xl text-xs font-bold text-black bg-white hover:bg-zinc-200 transition-all uppercase tracking-wider"
                                >
                                  Consult AI Coach Chat
                                </button>
                              </div>

                            </div>
                          </motion.div>
                        ) : (
                          <div className="p-10 rounded-2xl border border-white/5 bg-zinc-900/10 flex flex-col items-center justify-center text-center min-h-[450px] glass">
                            <Camera className="w-12 h-12 text-zinc-650 mb-4 animate-pulse" />
                            <h3 className="text-lg font-display text-zinc-400">Waiting for Scanner input...</h3>
                            <p className="text-xs text-zinc-500 max-w-sm mt-1.5">
                              Please upload your high-resolution face/body photo or select an angular model preset to compiling looksmax metrics.
                            </p>
                          </div>
                        )}
                      </AnimatePresence>

                    </div>

                  </div>
                </div>
              )}

              {/* COACHES SECTION WORK AREA */}
              {activeTab === 'coaches' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  
                  {/* Left Coach Switch Panel */}
                  <div className="md:col-span-4 space-y-3.5 p-4 rounded-2xl bg-zinc-900/40 border border-white/5">
                    <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider mb-2 block">Choose Coach Persona</span>
                    
                    {[
                      { type: 'looksmax' as CoachType, name: 'Grooming & Hair', sub: 'Looksmaxxer Pro', avatar: '💇‍♂️' },
                      { type: 'fitness' as CoachType, name: 'Aesthetic Physique', sub: 'Leaning & V-Taper', avatar: '🏋️‍♂️' },
                      { type: 'fashion' as CoachType, name: 'Style Director', sub: 'Quiet Luxury Fits', avatar: '🕴️' },
                      { type: 'skincare' as CoachType, name: 'Dermal Specialist', sub: 'Barrier Protection', avatar: '🧼' },
                      { type: 'motivation' as CoachType, name: 'Willpower Mentor', sub: 'Discipline Master', avatar: '🧠' },
                    ].map((coach) => (
                      <button
                        key={coach.type}
                        onClick={() => setActiveCoach(coach.type)}
                        className={`w-full p-3 rounded-xl border text-left transition-all flex items-center gap-3.5 ${
                          activeCoach === coach.type
                            ? 'border-neon-blue bg-white/5'
                            : 'border-transparent hover:bg-white/5 text-zinc-400 hover:text-white'
                        }`}
                      >
                        <span className="text-2xl">{coach.avatar}</span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-white leading-tight uppercase font-mono">{coach.name}</h4>
                          <p className="text-[10px] text-zinc-500 truncate">{coach.sub}</p>
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Daily Chat Container Panel */}
                  <div className="md:col-span-8 p-4 md:p-6 rounded-2xl border border-white/5 bg-zinc-900/60 flex flex-col h-[520px]">
                    <div className="flex justify-between items-center pb-4 border-b border-white/5 mb-4">
                      <div>
                        <h4 className="text-base font-bold text-white capitalize flex items-center gap-1.5 font-mono">
                          🧑‍💼 Active Coach: <span className="text-neon-cyan">{activeCoach} specialist</span>
                        </h4>
                        <p className="text-[10px] text-zinc-500">Responsive live feedback connected with AI Studio</p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono">
                        Active pipeline
                      </span>
                    </div>

                    {/* Chat Bubble Scrollable */}
                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 mb-4 select-text">
                      {chatMessages[activeCoach]?.map((msg) => (
                        <div
                          key={msg.id}
                          className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                        >
                          <div
                            className={`max-w-[85%] rounded-2xl p-3.5 text-xs inline-block leading-relaxed ${
                              msg.sender === 'user'
                                ? 'bg-gradient-to-tr from-neon-blue/20 to-neon-purple/5 border border-neon-blue/25 text-white'
                                : 'bg-zinc-950 border border-white/5 text-zinc-300'
                            }`}
                          >
                            <p>{msg.text}</p>
                            <span className="text-[9px] text-zinc-600 block mt-1.5 text-right font-mono">{msg.timestamp}</span>
                          </div>
                        </div>
                      ))}

                      {isChatTyping && (
                        <div className="flex justify-start">
                          <div className="bg-zinc-950 border border-white/5 rounded-2xl p-3.5 text-xs">
                            <span className="flex items-center gap-1 text-zinc-450 font-mono text-[10px]">
                              Analyzing frame parameters
                              <span className="animate-ping text-neon-blue">...</span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Chat Prompt Input box form */}
                    <form onSubmit={handleSendMessage} className="flex gap-2 bg-transparent border-none p-0">
                      <input
                        type="text"
                        value={userInputMessage}
                        onChange={(e) => setUserInputMessage(e.target.value)}
                        placeholder="Say hello, share physical milestones or ask style tips..."
                        className="flex-1 px-4 py-3 text-xs rounded-xl bg-zinc-950 border border-white/5 focus:border-neon-cyan focus:outline-none"
                      />
                      <button
                        type="submit"
                        className="p-3 rounded-xl bg-white text-black hover:bg-zinc-200 transition-all"
                      >
                        <Send className="w-4 h-4 text-black" />
                      </button>
                    </form>
                  </div>

                </div>
              )}

              {/* ROADMAP / DISCIPLINE SECTION TABS */}
              {activeTab === 'roadmap' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
                  
                  {/* Left streaks & metrics */}
                  <div className="md:col-span-4 space-y-6">
                    <div className="p-6 rounded-2xl border border-white/5 bg-zinc-900/40 text-center">
                      <Flame className="w-12 h-12 text-amber-500 mx-auto animate-pulse" />
                      <h3 className="text-3xl font-display font-bold text-white mt-3">12 Days Streak</h3>
                      <p className="text-xs text-zinc-550 mt-1 uppercase tracking-wide font-mono">My discipline consistency score</p>
                      
                      <div className="grid grid-cols-2 gap-2 mt-6 border-t border-white/5 pt-6">
                        <div className="text-center">
                          <span className="text-[9px] uppercase text-zinc-500">Perfect Cleanses</span>
                          <div className="text-lg font-bold text-teal-400 mt-1">28</div>
                        </div>
                        <div className="text-center">
                          <span className="text-[9px] uppercase text-zinc-500">Water volume</span>
                          <div className="text-lg font-bold text-neon-blue mt-1">42 Liters</div>
                        </div>
                      </div>
                    </div>

                    {/* Advice card block */}
                    <div className="p-6 rounded-2xl bg-gradient-to-tr from-neon-blue/10 to-neon-purple/5 border border-white/5">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
                        🔥 High-Performance Advice
                      </h4>
                      <p className="text-xs text-zinc-350 leading-relaxed mt-2.5 font-sans">
                        Shedding facial puffiness comes strictly from stabilizing sleep cycles and limiting overall sodium limits. Do not sleep on your facial bones posture! Standard corrected mewing tightens mandible lines in 30 days. Keep pushing.
                      </p>
                    </div>
                  </div>

                  {/* Right Habits Tracker board list */}
                  <div className="md:col-span-8 p-6 rounded-2xl border border-white/5 bg-zinc-900/60">
                    <div className="flex justify-between items-center mb-6">
                      <div>
                        <h4 className="text-base font-bold text-white font-mono">Interactive Daily Habit streaker</h4>
                        <p className="text-xs text-zinc-550">Compounding daily small wins builds total physical structure.</p>
                      </div>
                      <span className="text-xs font-mono font-bold text-indigo-400">Streak log</span>
                    </div>

                    <div className="space-y-3">
                      {habitList.map((habit) => (
                        <div
                          key={habit.id}
                          className="p-4 bg-zinc-950 border border-white/5 hover:border-white/10 rounded-xl flex justify-between items-center transition-all"
                        >
                          <div className="flex items-center gap-3.5">
                            <button
                              onClick={() => toggleHabit(habit.id)}
                              className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all ${
                                habit.completed
                                  ? 'border-neon-cyan bg-neon-cyan/25 text-neon-blue'
                                  : 'border-white/10'
                              }`}
                            >
                              {habit.completed && <Check className="w-3.5 h-3.5" />}
                            </button>
                            <div>
                              <span className={`text-xs font-semibold ${habit.completed ? 'line-through text-zinc-550' : 'text-neutral-250'}`}>{habit.name}</span>
                              <span className="text-[9px] block text-zinc-500 font-mono capitalize mt-0.5">{habit.category} focus category</span>
                            </div>
                          </div>

                          <span className="text-xs font-bold text-white bg-white/5 px-2.5 py-1 rounded font-mono">
                            🔥 {habit.streak}d
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              )}

              {/* LOGS HISTORY LIST TABS */}
              {activeTab === 'history' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xl font-display font-medium text-white">My Glowing-Up Historics Logs</h3>
                      <p className="text-xs text-zinc-550 mt-1">Review your physical telemetry coordinates captured so far in this browser session.</p>
                    </div>
                    {scanHistory.length > 0 && (
                      <button
                        onClick={async () => {
                          if (confirm('Erase all local visual scans logs?')) {
                            // Loop delete
                            alert('Cleared cache logs.');
                            setScanHistory([]);
                          }
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-red-500/20 bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-bold font-mono uppercase"
                      >
                        Reset logs
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {scanHistory.map((scanItem) => (
                      <div
                        key={scanItem.id}
                        className="p-5 rounded-2xl border border-white/5 bg-zinc-900/30 flex justify-between items-center glass"
                      >
                        <div>
                          <span className="text-[10px] text-neon-blue font-mono uppercase font-bold tracking-wider">{scanItem.type} Scan</span>
                          <h4 className="font-semibold text-white mt-1">Attractiveness Rank: {scanItem.score} / 10</h4>
                          <span className="text-[10px] block text-zinc-500 font-mono mt-1">Captured: {new Date(scanItem.createdAt).toLocaleDateString()}</span>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => setCurrentReport(scanItem)}
                            className="py-1.5 px-4 rounded-xl text-xs font-bold text-black bg-white hover:bg-zinc-200 transition-all font-display uppercase tracking-wider"
                          >
                            Open Report
                          </button>
                        </div>
                      </div>
                    ))}

                    {scanHistory.length === 0 && (
                      <div className="col-span-2 text-center py-16 rounded-2xl bg-zinc-900/10 border border-white/5 p-12 glass">
                        <Camera className="w-10 h-10 text-zinc-650 mx-auto mb-4" />
                        <h4 className="text-sm font-semibold text-white">No historical records captured yet</h4>
                        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">Analyze model presets or upload face photos inside the Aesthetic Scanner Tab to produce logs.</p>
                      </div>
                    )}
                  </div>

                </div>
              )}

            </div>

          </div>

        </main>
      )}

      {/* SLEEK AUTHENTICATION WINDOW DIALOG */}
      <AnimatePresence>
        {isAuthOpen && (
          <div id="auth-modal-overlay" className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="relative w-full max-w-md rounded-2xl border border-white/10 bg-zinc-950 p-6 md:p-8 text-white shadow-2xl shadow-cyan-500/10"
            >
              <button
                id="auth-modal-close"
                onClick={() => setIsAuthOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full border border-white/5 hover:border-white/20 text-zinc-400 hover:text-white transition-all bg-zinc-900"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="text-center mb-6">
                <div className="w-8 h-8 rounded bg-gradient-to-tr from-neon-blue to-neon-purple flex items-center justify-center text-black font-bold mx-auto mb-3">H</div>
                <h3 className="text-xl font-display font-medium text-white-warm">{isSignUp ? 'Launch Your High-Agency Upgrade' : 'Authenticate Credentials'}</h3>
                <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto">Gain priority server-side dermal mapping loops and historical progress reports tracking.</p>
              </div>

              {/* OAuth buttons */}
              <div className="space-y-2.5 mb-5 select-none">
                <button
                  type="button"
                  onClick={() => {
                    setUser({
                      id: `usr_${Math.floor(Math.random() * 1000)}`,
                      email: 'google.user@gmail.com',
                      subscription: 'free',
                      scansRemaining: 5
                    });
                    setIsAuthOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl border border-white/15 bg-zinc-900/40 hover:bg-zinc-900 text-xs font-semibold text-neutral-300 flex items-center justify-center gap-2.5 transition-all"
                >
                  <img src="https://images.unsplash.com/photo-1573804633927-bfcbcd909acd?q=80&w=200" className="w-4 h-4 rounded-full object-cover" alt="" />
                  Continue with Google
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setUser({
                      id: `usr_${Math.floor(Math.random() * 1000)}`,
                      email: 'apple.id@icloud.com',
                      subscription: 'free',
                      scansRemaining: 5
                    });
                    setIsAuthOpen(false);
                  }}
                  className="w-full py-2.5 rounded-xl border border-white/15 bg-zinc-900/40 hover:bg-zinc-900 text-xs font-semibold text-neutral-300 flex items-center justify-center gap-2.5 transition-all"
                >
                  Continue with Apple ID
                </button>
              </div>

              <div className="flex items-center gap-2 mb-5">
                <div className="flex-1 h-px bg-white/5" />
                <span className="text-[10px] uppercase font-mono text-zinc-500">or traditional</span>
                <div className="flex-1 h-px bg-white/5" />
              </div>

              {/* Form entries */}
              <form onSubmit={handleAuthSubmit} className="space-y-3.5 bg-transparent border-none p-0">
                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-semibold mb-1">Email address</label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="e.g. alex@humansthetics.ai"
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:border-neon-cyan focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[9px] uppercase tracking-wider text-zinc-500 font-semibold mb-1">Secret Password</label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full px-4 py-2.5 bg-zinc-900 border border-white/10 rounded-xl text-xs text-white focus:border-neon-cyan focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 mt-4 rounded-xl text-xs font-bold text-black bg-white hover:bg-zinc-200 transition-all uppercase tracking-widest"
                >
                  {isSignUp ? 'Launch Account' : 'Secure Entry'}
                </button>
              </form>

              {/* Switch links */}
              <div className="mt-5 text-center">
                <button
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-[11px] text-zinc-450 hover:text-white transition-all underline"
                >
                  {isSignUp ? 'Already own an account? Sign In' : 'New to Humansthetics? onboard now'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* RETHINK SUBSCRIPTION MODAL WRAPPER */}
      <SubscriptionModal
        isOpen={isSubOpen}
        onClose={() => setIsSubOpen(false)}
        currentPlan={user?.subscription || 'free'}
        onUpgradeSuccess={(p) => {
          if (user) {
            setUser({ ...user, subscription: p });
            alert('Premium Pro Access initialized successfully. Enjoy limitless facial maps!');
          }
        }}
      />

    </div>
  );
}
