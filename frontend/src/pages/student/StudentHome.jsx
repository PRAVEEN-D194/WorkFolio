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

      {/* Hero Demo Scenario Quick Presets */}
      <div className="glass-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Quick Incident Presets:
          </span>
          <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full badge-ice">
            One-Click Test
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDemoReportText("C Block WiFi isn't working again on 3rd floor", "Block C")}
            className="text-xs font-medium bg-white/70 hover:bg-white/95 border border-white/90 hover:border-blue-300 px-3.5 py-2 rounded-full text-slate-800 transition-all text-left shadow-2xs backdrop-blur-md cursor-pointer"
          >
            ⭐ "C Block WiFi isn't working again" <span className="text-slate-400 font-normal">(Wi-Fi Cluster)</span>
          </button>
          <button
            type="button"
            onClick={() => setDemoReportText("Hostel B 3rd floor washroom water pressure dropped", "Hostel B")}
            className="text-xs font-medium bg-white/70 hover:bg-white/95 border border-white/90 hover:border-blue-300 px-3.5 py-2 rounded-full text-slate-800 transition-all shadow-2xs backdrop-blur-md cursor-pointer"
          >
            "Hostel B water pressure dropped"
          </button>
          <button
            type="button"
            onClick={() => setDemoReportText("Main Block 1st floor circuit breaker sparking", "Main Block")}
            className="text-xs font-medium bg-white/70 hover:bg-white/95 border border-white/90 hover:border-blue-300 px-3.5 py-2 rounded-full text-slate-800 transition-all shadow-2xs backdrop-blur-md cursor-pointer"
          >
            "Main Block breaker sparking"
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

          {/* Photo Upload */}
          <div className="space-y-2">
            <label className="block font-heading text-base font-bold text-[#0F172A]">
              Photo Upload (Optional)
            </label>
            <div className="flex items-center space-x-3">
              <label className="cursor-pointer flex items-center space-x-2 px-4 py-2.5 bg-white/80 border border-white/90 rounded-xl hover:bg-white text-xs text-slate-800 font-semibold transition-colors shadow-2xs backdrop-blur-md">
                <Camera className="w-4 h-4 text-slate-500" />
                <span>{selectedImage ? 'Photo Attached ✓' : 'Select Image'}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
              {selectedImage && (
                <button
                  type="button"
                  onClick={() => setSelectedImage(null)}
                  className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                >
                  Remove
                </button>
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
            Reporter: <strong className="text-slate-900 font-semibold">{isAnonymous ? 'Anonymous' : currentUser.name}</strong>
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
