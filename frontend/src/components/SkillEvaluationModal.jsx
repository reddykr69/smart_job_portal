import { useState } from 'react';
import {
  X, Mail, Phone, FileText, ShieldCheck, AlertTriangle, XCircle,
  GraduationCap, Briefcase, Check, Ban
} from 'lucide-react';
import api from '../api/axios';

export default function SkillEvaluationModal({ applicant, onClose, onStatusUpdated }) {
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState('');

  if (!applicant) return null;

  const handleViewResume = async () => {
    try {
      const res = await api.get(`/profile/resume/${applicant.seekerId}`, {
        responseType: 'blob'
      });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load resume PDF.');
    }
  };

  const handleStatus = async (status) => {
    setUpdating(true);
    setError('');
    try {
      const res = await api.patch(`/applications/${applicant.applicationId}/status`, { status });
      onStatusUpdated(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update application status.');
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-2xl w-full max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Candidate Skill Evaluation</h2>
            <p className="text-xs text-slate-500">Applied for: {applicant.jobTitle}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {error}
            </div>
          )}

          {/* Header with Match Score Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <div>
              <div className="flex items-center gap-2.5">
                <h3 className="text-xl font-bold text-slate-900">{applicant.fullName}</h3>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    applicant.status === 'ACCEPTED'
                      ? 'bg-emerald-100 text-emerald-700'
                      : applicant.status === 'REJECTED'
                      ? 'bg-red-100 text-red-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {applicant.status}
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-slate-600 mt-1.5">
                <span className="inline-flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-slate-400" />
                  {applicant.email}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Phone className="w-4 h-4 text-slate-400" />
                  {applicant.phone}
                </span>
              </div>
              <div className="mt-3">
                {applicant.hasResume ? (
                  <button
                    type="button"
                    onClick={handleViewResume}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0D9488] hover:text-[#0F766E] bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200"
                  >
                    <FileText className="w-4 h-4" />
                    View Resume (PDF)
                  </button>
                ) : (
                  <span className="text-xs text-slate-400 italic">No resume uploaded</span>
                )}
              </div>
            </div>

            <div className="shrink-0 text-center px-5 py-3 rounded-2xl bg-[#0D9488] text-white shadow-sm">
              <div className="text-3xl font-extrabold leading-none">{applicant.matchScore}%</div>
              <div className="text-[11px] font-semibold tracking-wider uppercase mt-1 text-teal-100">
                Match Score
              </div>
            </div>
          </div>

          {/* Education & Experience Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                <GraduationCap className="w-4 h-4 text-[#0D9488]" />
                Education
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {applicant.education || 'Not specified'}
              </div>
            </div>
            <div className="p-4 rounded-xl border border-slate-200 bg-white">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 mb-1">
                <Briefcase className="w-4 h-4 text-[#0D9488]" />
                Experience
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {applicant.experienceYears ?? 0} {applicant.experienceYears === 1 ? 'year' : 'years'}
              </div>
            </div>
          </div>

          {/* Explainable Skill Breakdown */}
          <div>
            <h4 className="text-sm font-bold text-slate-900 mb-3">Skill Match Breakdown</h4>
            <div className="flex flex-wrap gap-2 mb-4">
              {applicant.matchedSkills?.map((ms) =>
                ms.verified ? (
                  <span
                    key={ms.skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {ms.skill}
                  </span>
                ) : (
                  <span
                    key={ms.skill}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {ms.skill} (unverified)
                  </span>
                )
              )}

              {applicant.missingSkills?.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200"
                >
                  <XCircle className="w-3.5 h-3.5" />
                  {skill}
                </span>
              ))}
            </div>

            {/* Legend */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 bg-slate-50 px-3.5 py-2.5 rounded-xl border border-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Verified (1.0x weight)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
                Self-declared / unverified (0.5x weight)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
                Missing required skill (0x)
              </span>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-end gap-3 bg-slate-50 rounded-b-2xl">
          <button
            type="button"
            disabled={updating || applicant.status === 'REJECTED'}
            onClick={() => handleStatus('REJECTED')}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-red-200 bg-white text-red-600 hover:bg-red-50 disabled:opacity-50 font-semibold text-sm transition-colors"
          >
            <Ban className="w-4 h-4" />
            Reject Applicant
          </button>
          <button
            type="button"
            disabled={updating || applicant.status === 'ACCEPTED'}
            onClick={() => handleStatus('ACCEPTED')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] disabled:opacity-50 text-white font-semibold text-sm shadow-sm transition-colors"
          >
            <Check className="w-4 h-4" />
            Accept Applicant
          </button>
        </div>
      </div>
    </div>
  );
}
