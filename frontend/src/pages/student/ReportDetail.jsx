import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ReportAPI } from '../../services/api';
import Timeline from '../../components/Timeline';
import PriorityBadge from '../../components/PriorityBadge';
import { ArrowLeft } from 'lucide-react';

export default function ReportDetail() {
  const { id } = useParams();
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDetails() {
      try {
        setLoading(true);
        const res = await ReportAPI.getReportById(id);
        setReportData(res.data);
      } catch (err) {
        console.error('Failed to load report:', err);
      } finally {
        setLoading(false);
      }
    }
    if (id) fetchDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-ink-muted text-sm font-sans">
        Loading incident details...
      </div>
    );
  }

  if (!reportData || !reportData.report) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center glass-card">
        <p className="text-sm font-sans text-ink-muted">Incident report not found.</p>
        <Link to="/student/my-reports" className="mt-3 inline-block text-xs font-sans text-accent hover:underline">
          ← Back to My Reports
        </Link>
      </div>
    );
  }

  const { report, history, cluster } = reportData;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 sm:py-10 space-y-6 animate-fadeIn">
      
      <Link to="/student/my-reports" className="inline-flex items-center gap-1.5 text-xs font-sans font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to My Reports</span>
      </Link>

      <div className="glass-card p-6 sm:p-9 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#DCE6F8] dark:border-white/10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-sans font-bold text-[#232C97] dark:text-[#C4D9FF] bg-[#E8F9FF] dark:bg-white/10 border border-[#C4D9FF] px-3 py-1 rounded-full uppercase tracking-wider">
                {report.category}
              </span>
              <span className="text-xs font-sans text-ink-muted">
                Report #{report.id}
              </span>
            </div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#232C97] dark:text-[#EEF3FF] mt-1">
              {report.description}
            </h1>
          </div>

          <PriorityBadge score={report.priority_score || 85} size="lg" />
        </div>

        {/* Timeline */}
        <div className="bg-white/70 dark:bg-white/5 p-6 rounded-2xl border border-border">
          <div className="font-serif text-lg font-bold text-ink mb-3">
            Status Lifecycle
          </div>
          <Timeline
            currentStatus={report.status}
            history={history}
            createdAt={report.created_at}
          />
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-sans">
          <div className="p-4 bg-white/70 dark:bg-white/5 rounded-xl border border-border space-y-1">
            <span className="text-ink-muted text-[11px]">Location Node</span>
            <div className="text-base font-serif font-bold text-ink">{report.location}</div>
          </div>

          <div className="p-4 bg-white/70 dark:bg-white/5 rounded-xl border border-border space-y-1">
            <span className="text-ink-muted text-[11px]">Assigned Department</span>
            <div className="text-base font-serif font-bold text-ink">{report.department_id}</div>
          </div>
        </div>

        {/* AI Interpretation */}
        {report.ai_summary && (
          <div className="p-5 bg-[#E8F9FF]/40 dark:bg-white/5 rounded-2xl border border-[#C4D9FF]/50 space-y-2">
            <span className="text-xs font-sans font-semibold text-[#232C97] dark:text-[#C4D9FF] uppercase tracking-wider block">
              AI Incident Interpretation
            </span>
            <p className="text-sm text-ink leading-relaxed font-sans">
              {report.ai_summary}
            </p>
          </div>
        )}

        {/* Linked Cluster */}
        {cluster && (
          <div className="p-5 rounded-2xl border border-[#C4D9FF] dark:border-[#C4D9FF]/40 bg-[#E8F9FF]/50 dark:bg-[#C5BAFF]/[0.06] space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[#232C97] dark:text-[#C4D9FF] font-sans uppercase tracking-wider">
                Associated Recurring Issue Cluster
              </span>
              <span className="font-sans text-[#232C97] dark:text-[#C4D9FF] font-semibold px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-white/10 border border-[#C4D9FF]">
                {cluster.report_count} Related Reports
              </span>
            </div>
            <div className="font-serif text-xl font-bold text-ink">
              {cluster.title}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
