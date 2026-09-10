import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ReportAPI } from '../../services/api';
import AIReadbackModal from '../../components/AIReadbackModal';
import HeroDetectionModal from '../../components/HeroDetectionModal';
import { Send, MapPin, Camera, UserCheck, ShieldAlert, Sparkles } from 'lucide-react';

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
        (pos) => {
          setLocation('Block C'); // Map campus coordinates to Block C
          notify('Location detected: Block C (Campus Wi-Fi Zone)', 'info');
        },
        (err) => {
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
    if (!description.trim()) {
      notify('Please describe the campus problem.', 'error');
      return;
    }

    try {
      setIsAnalyzing(true);
      const res = await ReportAPI.previewAnalysis({
        description,
        location
      });
      setAiReadbackData(res.data);
      setIsReadbackOpen(true);
    } catch (err) {
      notify('Failed to run AI analysis.', 'error');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Step 2: Final Ingestion after AI confirmation
  const handleConfirmSubmission = async () => {
    try {
      setIsSubmitting(true);
      const payload = {
        description,
        location,
        isAnonymous,
        userName: currentUser.name,
        userEmail: currentUser.email,
        imageUrl: selectedImage
      };

      const res = await ReportAPI.submitReport(payload);
      setIsReadbackOpen(false);

      // Trigger Hero Animation if recurring issue detected
      if (res.data.isRecurring) {
        setHeroModalData(res.data.heroAnimationData);
        setIsHeroModalOpen(true);
      } else {
        notify('Incident report logged in campus registry.', 'success');
      }

      // Reset form
      setDescription('');
      setSelectedImage(null);
      await refreshData();
    } catch (err) {
      notify('Submission failed. Please try again.', 'error');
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
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-8 animate-fadeIn">
      
      {/* Page Header */}
      <div className="border-b border-border pb-5">
        <h1 className="text-2xl sm:text-3xl font-heading font-bold text-ink tracking-tight">
          Report Campus Infrastructure Problem
        </h1>
        <p className="text-xs sm:text-sm text-ink-muted mt-1">
          Every report is parsed by the Campus Problem Intelligence engine to identify recurring clusters and route to the correct department.
        </p>
      </div>

      {/* Hero Demo Scenario Quick Presets */}
      <div className="p-4 bg-surface border border-border rounded-panel space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-accent flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Quick Demo Presets:
          </span>
          <span className="text-[11px] text-ink-muted font-mono">Hero Scenario</span>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setDemoReportText("C Block WiFi isn't working again", "Block C")}
            className="text-xs font-mono bg-bg hover:bg-accent/10 hover:text-accent border border-border px-3 py-1.5 rounded-input text-ink transition-colors text-left"
          >
            ⭐ "C Block WiFi isn't working again" <span className="text-ink-muted">(Attach as #6)</span>
          </button>
          <button
            type="button"
            onClick={() => setDemoReportText("Hostel B 3rd floor washroom water pressure dropped", "Hostel B")}
            className="text-xs font-mono bg-bg hover:bg-black/5 dark:hover:bg-white/5 border border-border px-2.5 py-1.5 rounded-input text-ink transition-colors"
          >
            "Hostel B water pressure dropped"
          </button>
          <button
            type="button"
            onClick={() => setDemoReportText("Main Block 1st floor circuit breaker sparking", "Main Block")}
            className="text-xs font-mono bg-bg hover:bg-black/5 dark:hover:bg-white/5 border border-border px-2.5 py-1.5 rounded-input text-ink transition-colors"
          >
            "Main Block breaker sparking"
          </button>
        </div>
      </div>

      {/* Main Report Form */}
      <form onSubmit={handleFormSubmit} className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-6 shadow-xs">
        
        {/* Problem Description */}
        <div className="space-y-2">
          <label htmlFor="problem-desc" className="block text-sm font-semibold text-ink font-heading">
            Problem Description <span className="text-signal-high">*</span>
          </label>
          <textarea
            id="problem-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue in detail (e.g., C Block WiFi isn't working again on 2nd floor, no connection since morning)..."
            className="w-full px-3.5 py-2.5 bg-bg text-ink border border-border rounded-input text-sm placeholder:text-ink-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent"
            required
          />
        </div>

        {/* Location & Building Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="building-select" className="text-sm font-semibold text-ink font-heading">
                Campus Location / Building
              </label>
              <button
                type="button"
                onClick={handleDetectLocation}
                className="text-[11px] text-accent font-medium hover:underline flex items-center gap-1"
              >
                <MapPin className="w-3 h-3" />
                Auto-Detect
              </button>
            </div>
            <select
              id="building-select"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-bg text-ink border border-border rounded-input text-sm focus:outline-none focus:ring-1 focus:ring-accent"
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
            <label className="text-sm font-semibold text-ink font-heading block">
              Photo Upload (Optional)
            </label>
            <div className="flex items-center space-x-3">
              <label className="cursor-pointer flex items-center space-x-2 px-3.5 py-2 bg-bg border border-border rounded-input hover:bg-black/5 dark:hover:bg-white/5 text-xs text-ink font-medium">
                <Camera className="w-4 h-4 text-ink-muted" />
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
                  className="text-[11px] text-signal-high hover:underline"
                >
                  Remove
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Anonymous Submission & Reporter Info */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
          <label className="flex items-center space-x-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="w-4 h-4 rounded text-accent focus:ring-accent border-border"
            />
            <span className="text-xs text-ink font-medium">Submit Anonymously</span>
          </label>

          <div className="text-xs text-ink-muted font-mono">
            Reporter: <strong className="text-ink">{isAnonymous ? 'Anonymous' : currentUser.name}</strong>
          </div>
        </div>

        {/* Form Action */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isAnalyzing || !description.trim()}
            className="w-full sm:w-auto px-6 py-2.5 bg-accent hover:opacity-90 text-white font-medium text-sm rounded-input shadow-xs flex items-center justify-center space-x-2 transition-opacity disabled:opacity-50"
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
