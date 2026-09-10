import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ReportAPI } from '../../services/api';
import Timeline from '../../components/Timeline';
import PriorityBadge from '../../components/PriorityBadge';
import { ArrowLeft, MapPin, Building, ShieldCheck, Layers } from 'lucide-react';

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
      <div className="max-w-4xl mx-auto px-4 py-12 text-center text-ink-muted text-sm font-mono">
        Loading incident details...
      </div>
    );
  }

  if (!reportData || !reportData.report) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12 text-center">
        <p className="text-sm text-ink-muted">Incident report not found.</p>
        <Link to="/student/my-reports" className="mt-3 inline-block text-xs text-accent hover:underline">
          ← Back to My Reports
        </Link>
      </div>
    );
  }

  const { report, history, cluster } = reportData;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6 animate-fadeIn">
      
      <Link to="/student/my-reports" className="inline-flex items-center gap-1 text-xs font-medium text-ink-muted hover:text-ink">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to My Reports</span>
      </Link>

      <div className="bg-surface border border-border rounded-panel p-6 sm:p-8 space-y-6 shadow-xs">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-border">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono font-bold text-accent bg-accent/10 px-2.5 py-0.5 rounded-input">
                {report.category}
              </span>
              <span className="text-xs font-mono text-ink-muted">
                Report #{report.id}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-heading font-bold text-ink mt-2">
              {report.description}
            </h1>
          </div>

          <PriorityBadge score={report.priority_score || 85} size="lg" />
        </div>

        {/* Timeline */}
        <div className="bg-bg/60 p-5 rounded-panel border border-border">
          <div className="text-xs font-semibold text-ink font-heading mb-2">
            Status Lifecycle
          </div>
          <Timeline
            currentStatus={report.status}
            history={history}
            createdAt={report.created_at}
          />
        </div>

        {/* Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-mono">
          <div className="p-3.5 bg-bg rounded-panel border border-border space-y-1">
            <span className="text-ink-muted text-[10px]">Location Node</span>
            <div className="text-sm font-semibold text-ink">{report.location}</div>
          </div>

          <div className="p-3.5 bg-bg rounded-panel border border-border space-y-1">
            <span className="text-ink-muted text-[10px]">Assigned Department</span>
            <div className="text-sm font-semibold text-ink">{report.department_id}</div>
          </div>
        </div>

        {/* AI Interpretation */}
        {report.ai_summary && (
          <div className="p-4 bg-bg rounded-panel border border-border space-y-1.5">
            <span className="text-xs font-mono font-semibold text-accent block">
              AI Incident Interpretation:
            </span>
            <p className="text-xs text-ink leading-relaxed font-sans">
              {report.ai_summary}
            </p>
          </div>
        )}

        {/* Linked Cluster */}
        {cluster && (
          <div className="p-4 rounded-panel border border-accent/30 bg-accent/5 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-accent font-heading">
                Associated Recurring Issue Cluster
              </span>
              <span className="font-mono text-accent font-semibold">
                {cluster.report_count} Related Reports
              </span>
            </div>
            <div className="text-sm font-heading font-bold text-ink">
              {cluster.title}
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
