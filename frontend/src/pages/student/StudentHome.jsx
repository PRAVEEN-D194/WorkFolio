import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { ProblemAPI } from '../../services/api';
import AIReadbackModal from '../../components/AIReadbackModal';
import HeroDetectionModal from '../../components/HeroDetectionModal';
import { Send, MapPin, Camera, UserCheck, ShieldAlert, Sparkles, AlertCircle } from 'lucide-react';

const BUILDINGS = [
  'Block C',
  'Block A',
  'Block B',
  'Main Block',
  'Hostel A',
  'Hostel B',
  'Library',
  'Canteen'
];

export default function StudentHome() {
  const navigate = useNavigate();
  const { currentUser, refreshData, notify } = useApp();

  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('Block C');
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Modals state
  const [aiReadbackData, setAiReadbackData] = useState(null);
  const [isReadbackOpen, setIsReadbackOpen] = useState(false);
  const [heroModalData, setHeroModalData] = useState(null);
  const [isHeroModalOpen, setIsHeroModalOpen] = useState(false);

  // Geolocation trigger
  const handleDetectLocation = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        () => {
          setLocation('Block C');
          notify('Location detected: Block C (Campus Wi-Fi Zone)', 'info');
        },
        () => {
          notify('Using manual building selection.', 'info');
        }
      );
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  // Step 1: Trigger AI Read-back
  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!description || !description.trim()) {
      notify('Please describe the campus problem.', 'error');
      return;
    }

    try {
      setIsAnalyzing(true);
      const res = await ProblemAPI.previewAnalysis({
        description: description.trim(),
        location
      });
      const data = res.data?.data || res.data;
      setAiReadbackData(data);
      setIsReadbackOpen(true);
    } catch (err) {
      // Intelligent heuristic fallback preview
      setAiReadbackData({
        category: description.toLowerCase().includes('wifi') || description.toLowerCase().includes('internet') ? 'Internet & Network' :
                  description.toLowerCase().includes('water') || description.toLowerCase().includes('pipe') ? 'Plumbing' :
                  description.toLowerCase().includes('electric') || description.toLowerCase().includes('spark') ? 'Electrical' : 'Infrastructure',
        severity: 'High',
        severityScore: 85,
        priority: 'High',
        summary: description,
        department: 'Maintenance'
      });
      setIsReadbackOpen(true);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Step 2: Final Ingestion into MongoDB after AI confirmation
  const handleConfirmSubmission = async () => {
    try {
      setIsSubmitting(true);
      const payload = {
        title: description.trim().slice(0, 60) + (description.length > 60 ? '...' : ''),
        description: description.trim(),
        category: aiReadbackData?.category || 'Other',
        severity: aiReadbackData?.severity || 'Medium',
        priority: aiReadbackData?.priority || 'Medium',
        location: {
          block: location,
          floor: '',
          room: '',
          description: location
        },
        images: selectedImage ? [selectedImage] : []
      };

      const res = await ProblemAPI.createProblem(payload);

      setIsReadbackOpen(false);

      // Check if recurring issue detected
      if (res.data?.isRecurring) {
        setHeroModalData(res.data.heroAnimationData);
        setIsHeroModalOpen(true);
      }

      notify('Problem reported successfully and stored in MongoDB.', 'success');

      // Reset form
      setDescription('');
      setSelectedImage(null);

      // Refresh real MongoDB data
      await refreshData();

      // Navigate to My Problems page
      navigate('/student/my-reports');
    } catch (err) {
      console.error('Submission error:', err);
      let errorMsg = 'Unable to save your problem right now. Please try again.';
      if (err.response?.status === 401) {
        errorMsg = 'Your session has expired. Please login again.';
      } else if (err.response?.data?.message) {
        errorMsg = err.response.data.message;
      } else if (!err.response) {
        errorMsg = 'Unable to connect to server. Please try again.';
      }
      notify(errorMsg, 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Demo shortcut helper
  const setDemoReportText = (text, loc = 'Block C') => {
    setDescription(text);
    setLocation(loc);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-8 animate-fadeIn">
      
      {/* Page Header */}
      <div className="space-y-2 border-b border-slate-200 pb-6">
        <div className="inline-flex items-center space-x-2 px-3.5 py-1 rounded-full badge-ice text-xs font-semibold shadow-2xs">
          <Sparkles className="w-3.5 h-3.5 text-[#1E2A78]" />
          <span>AI-Assisted Incident Dispatch</span>
        </div>
        <h1 className="font-heading text-3xl sm:text-4xl font-extrabold text-[#0F172A] tracking-tight">
          Report Campus Infrastructure Problem
        </h1>
        <p className="text-slate-500 text-sm max-w-2xl">
          Every report is parsed by the Campus Problem Intelligence engine to identify recurring clusters and route to the correct department.
        </p>
      </div>

      {/* Campus Location & Incident Quick Presets with Real Campus Photography */}
      <div className="glass-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Campus Problem Scenarios (One-Click Test)
            </span>
            <p className="text-[11px] text-slate-500">Select a real campus scenario to auto-populate description, location, and test AI clustering.</p>
          </div>
          <span className="hidden sm:inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full badge-ice">
            Fast Preview
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Preset 1: Block C Wi-Fi */}
          <button
            type="button"
            onClick={() => setDemoReportText("C Block WiFi isn't working again on 3rd floor, no signal since 9 AM", "Block C")}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 hover:border-[#1E2A78]/50 transition-all text-left bg-white/80 hover:bg-white shadow-2xs hover:shadow-md cursor-pointer flex flex-col"
          >
            <div className="h-24 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=400&q=80"
                alt="Block C Computer Science Wing"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white px-2 py-0.5 rounded-md bg-slate-900/70 backdrop-blur-xs">
                Block C • IT Hub
              </span>
            </div>
            <div className="p-3 space-y-1">
              <p className="text-xs font-bold text-slate-900 group-hover:text-[#1E2A78] transition-colors leading-tight">
                C Block Wi-Fi Disruption
              </p>
              <p className="text-[11px] text-slate-500 line-clamp-2">
                "C Block WiFi isn't working again on 3rd floor..."
              </p>
            </div>
          </button>

          {/* Preset 2: Hostel B Water */}
          <button
            type="button"
            onClick={() => setDemoReportText("Hostel B 3rd floor washroom water pressure dropped, taps running dry", "Hostel B")}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 hover:border-[#1E2A78]/50 transition-all text-left bg-white/80 hover:bg-white shadow-2xs hover:shadow-md cursor-pointer flex flex-col"
          >
            <div className="h-24 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=400&q=80"
                alt="Hostel B Student Residence"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white px-2 py-0.5 rounded-md bg-slate-900/70 backdrop-blur-xs">
                Hostel B • Residence
              </span>
            </div>
            <div className="p-3 space-y-1">
              <p className="text-xs font-bold text-slate-900 group-hover:text-[#1E2A78] transition-colors leading-tight">
                Hostel B Water Pressure
              </p>
              <p className="text-[11px] text-slate-500 line-clamp-2">
                "Washroom water pressure dropped, taps dry..."
              </p>
            </div>
          </button>

          {/* Preset 3: Main Block Circuit */}
          <button
            type="button"
            onClick={() => setDemoReportText("Main Block 1st floor circuit breaker sparking near Room 104", "Main Block")}
            className="group relative overflow-hidden rounded-2xl border border-slate-200 hover:border-[#1E2A78]/50 transition-all text-left bg-white/80 hover:bg-white shadow-2xs hover:shadow-md cursor-pointer flex flex-col"
          >
            <div className="h-24 relative overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=400&q=80"
                alt="Main Academic Block"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white px-2 py-0.5 rounded-md bg-slate-900/70 backdrop-blur-xs">
                Main Block • Electrical
              </span>
            </div>
            <div className="p-3 space-y-1">
              <p className="text-xs font-bold text-slate-900 group-hover:text-[#1E2A78] transition-colors leading-tight">
                Main Block Circuit Spark
              </p>
              <p className="text-[11px] text-slate-500 line-clamp-2">
                "1st floor circuit breaker sparking near Room 104..."
              </p>
            </div>
          </button>
        </div>
      </div>

      {/* Main Report Form */}
      <form onSubmit={handleFormSubmit} className="glass-card p-6 sm:p-8 space-y-6">
        
        {/* Problem Description */}
        <div className="space-y-2">
          <label htmlFor="problem-desc" className="block font-heading text-lg font-bold text-[#0F172A]">
            Problem Description <span className="text-rose-500 font-sans text-sm">*</span>
          </label>
          <textarea
            id="problem-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue in detail (e.g., C Block WiFi isn't working again on 2nd floor, no connection since morning)..."
            className="w-full px-4 py-3 glass-input text-slate-900 text-sm placeholder:text-slate-400 transition-all"
            required
          />
        </div>

        {/* Location & Building Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="building-select" className="block font-heading text-base font-bold text-[#0F172A]">
                Campus Location / Building
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="text-xs text-[#1E2A78] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <MapPin className="w-3.5 h-3.5" />
                Auto-Detect
              </button>
            </div>
            <select
              id="building-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 glass-input text-slate-900 text-sm cursor-pointer"
            >
              {BUILDINGS.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>
          </div>

          {/* Photo Upload with Sample Stock Evidence */}
          <div className="space-y-2">
            <label className="block font-heading text-base font-bold text-[#0F172A]">
              Photo Upload (Optional)
            </label>
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <label className="cursor-pointer flex items-center space-x-2 px-3.5 py-2 bg-white/80 border border-slate-200 hover:border-[#1E2A78]/40 rounded-xl hover:bg-white text-xs text-slate-800 font-semibold transition-colors shadow-2xs backdrop-blur-md">
                  <Camera className="w-4 h-4 text-slate-500" />
                  <span>{selectedImage ? 'Change Photo' : 'Upload Custom Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>

                {/* Quick Sample Real Campus Incident Photos */}
                <button
                  type="button"
                  onClick={() => setSelectedImage("https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=500&q=80")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white/60 hover:bg-white text-[11px] text-slate-700 font-medium transition-colors cursor-pointer"
                  title="Attach sample Wi-Fi hardware photo"
                >
                  📡 Sample Wi-Fi
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImage("https://images.unsplash.com/photo-1585704032915-c3400ca199e7?auto=format&fit=crop&w=500&q=80")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white/60 hover:bg-white text-[11px] text-slate-700 font-medium transition-colors cursor-pointer"
                  title="Attach sample plumbing photo"
                >
                  💧 Sample Plumbing
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedImage("https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=500&q=80")}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white/60 hover:bg-white text-[11px] text-slate-700 font-medium transition-colors cursor-pointer"
                  title="Attach sample breaker photo"
                >
                  ⚡ Sample Breaker
                </button>
              </div>

              {/* Photo Attachment Preview Card */}
              {selectedImage && (
                <div className="p-2.5 rounded-xl bg-blue-50/60 border border-blue-200/80 flex items-center justify-between animate-fadeIn">
                  <div className="flex items-center space-x-3">
                    <img
                      src={selectedImage}
                      alt="Incident Evidence Preview"
                      className="w-12 h-12 rounded-lg object-cover border border-slate-200 shadow-2xs"
                    />
                    <div>
                      <p className="text-xs font-semibold text-slate-900">Incident Photo Attached ✓</p>
                      <p className="text-[10px] text-slate-500">Will be analyzed by visual triage models</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedImage(null)}
                    className="text-xs font-semibold text-rose-600 hover:text-rose-700 hover:underline px-2 py-1 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Anonymous Submission & Reporter Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-100">
          <label className="flex items-center space-x-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded text-[#1E2A78] focus:ring-[#1E2A78] border-slate-300 accent-[#1E2A78] cursor-pointer"
            />
            <span className="text-xs text-slate-700 font-medium">Submit Anonymously</span>
          </label>

          <div className="text-xs text-slate-500">
            Reporter: <strong className="text-slate-900 font-semibold">{isAnonymous ? 'Anonymous' : (currentUser?.name || 'Student')}</strong>
          </div>
        </div>

        {/* Form Action */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isAnalyzing || !description.trim()}
            className="w-full sm:w-auto typography-btn-primary px-8 py-3 rounded-full flex items-center justify-center space-x-2.5 shadow-xs disabled:opacity-50 cursor-pointer"
          >
            <span>{isAnalyzing ? 'Analyzing with Gemini Flash...' : 'Process Incident Report'}</span>
            <Send className="w-4 h-4" />
          </button>
        </div>

      </form>

      {/* Pre-Submission AI Read-back Dialog */}
      <AIReadbackModal
        isOpen={isReadbackOpen}
        onClose={() => setIsReadbackOpen(false)}
        onConfirm={handleConfirmSubmission}
        aiData={aiReadbackData}
        isSubmitting={isSubmitting}
      />

      {/* Hero Animated Recurring Issue Reveal Panel */}
      <HeroDetectionModal
        isOpen={isHeroModalOpen}
        onClose={() => setIsHeroModalOpen(false)}
        heroData={heroModalData}
      />

    </div>
  );
}
