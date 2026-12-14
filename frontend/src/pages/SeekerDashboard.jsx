import { useEffect, useState } from 'react';
import {
  UserCheck, Upload, FileText, Search, MapPin, DollarSign, Calendar,
  ShieldCheck, AlertTriangle, CheckCircle2, Sparkles, Briefcase
} from 'lucide-react';
import api from '../api/axios';
import { formatDeadline } from '../utils/formatDate';
import SkillQuizModal from '../components/SkillQuizModal';

export default function SeekerDashboard() {
  const [profile, setProfile] = useState(null);
  const [availableQuizSkills, setAvailableQuizSkills] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [matchPreviews, setMatchPreviews] = useState({});
  const [applications, setApplications] = useState([]);

  const [education, setEducation] = useState('');
  const [experienceYears, setExperienceYears] = useState(0);
  const [skillsInput, setSkillsInput] = useState('');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [resumeFile, setResumeFile] = useState(null);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [applyError, setApplyError] = useState('');
  const [quizSkill, setQuizSkill] = useState(null);

  const fetchProfileAndQuizzes = async () => {
    try {
      const [profRes, availRes] = await Promise.all([
        api.get('/profile'),
        api.get('/skills/available')
      ]);
      setProfile(profRes.data);
      setEducation(profRes.data.education || '');
      setExperienceYears(profRes.data.experienceYears ?? 0);
      setSkillsInput(profRes.data.skillsRaw || '');
      setAvailableQuizSkills(availRes.data);
    } catch (err) {
      console.error('Failed to load profile', err);
    }
  };

  const fetchApplications = async () => {
    try {
      const res = await api.get('/applications/mine');
      setApplications(res.data);
    } catch (err) {
      console.error('Failed to fetch applications', err);
    }
  };

  const fetchJobsAndPreviews = async (kw = keyword, loc = location) => {
    try {
      const res = await api.get('/jobs', {
        params: {
          keyword: kw || undefined,
          location: loc || undefined
        }
      });
      setJobs(res.data);
      const previews = {};
      await Promise.all(
        res.data.map(async (job) => {
          try {
            const pRes = await api.get(`/jobs/${job.id}/match-preview`);
            previews[job.id] = pRes.data;
          } catch {
            // ignore preview error
          }
        })
      );
      setMatchPreviews(previews);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    }
  };

  useEffect(() => {
    fetchProfileAndQuizzes();
    fetchApplications();
    fetchJobsAndPreviews('', '');
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileErr('');
    setSavingProfile(true);
    try {
      const res = await api.put('/profile', {
        education,
        experienceYears: Number(experienceYears) || 0,
        skills: skillsInput
      });
      setProfile(res.data);
      setSkillsInput(res.data.skillsRaw || '');
      setProfileMsg('Profile saved successfully!');
      fetchJobsAndPreviews();
      fetchApplications();
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadResume = async (e) => {
    e.preventDefault();
    if (!resumeFile) return;
    setProfileMsg('');
    setProfileErr('');
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append('file', resumeFile);
      const res = await api.post('/profile/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile(res.data);
      setResumeFile(null);
      setProfileMsg('Resume PDF uploaded successfully!');
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Resume upload failed.');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleApply = async (jobId) => {
    setApplyError('');
    try {
      await api.post('/applications', { jobId });
      fetchApplications();
    } catch (err) {
      setApplyError(err.response?.data?.message || 'Failed to apply.');
    }
  };

  const handleQuizCompleted = () => {
    fetchProfileAndQuizzes();
    fetchApplications();
    fetchJobsAndPreviews();
  };

  const appliedJobIds = new Set(applications.map((a) => a.jobId));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Seeker Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">
          Verify your skills with quick quizzes to boost your match score on job applications
        </p>
      </div>

      {/* Profile & Resume Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <UserCheck className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-lg font-bold text-slate-900">Profile &amp; Skills</h2>
          </div>

          {profileMsg && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm">
              {profileMsg}
            </div>
          )}
          {profileErr && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
              {profileErr}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Education</label>
                <input
                  type="text"
                  value={education}
                  onChange={(e) => setEducation(e.target.value)}
                  placeholder="B.Tech in Computer Science"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Experience (Years)</label>
                <input
                  type="number"
                  min={0}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="java, sql, react"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingProfile}
                className="px-5 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm shadow-sm"
              >
                {savingProfile ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>

          {/* Skill Badges with Verify Button */}
          {profile?.skills?.length > 0 && (
            <div className="mt-6 pt-5 border-t border-slate-100">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Your Skill Verification Status
              </h3>
              <div className="flex flex-wrap gap-2.5">
                {profile.skills.map((s) => {
                  const hasQuiz = availableQuizSkills.includes(s.skill);
                  const isVerified = s.status === 'VERIFIED';
                  return (
                    <div
                      key={s.skill}
                      className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
                        isVerified
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                          : 'bg-amber-50 border-amber-200 text-amber-800'
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>{s.skill}</span>
                      <span className="text-[11px] opacity-80">
                        {isVerified ? 'Verified ✓' : 'Self-declared'}
                      </span>
                      {hasQuiz && !isVerified && (
                        <button
                          type="button"
                          onClick={() => setQuizSkill(s.skill)}
                          className="ml-1 px-2 py-0.5 rounded-md bg-[#0D9488] hover:bg-[#0F766E] text-white text-[11px] font-semibold"
                        >
                          Verify this skill
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Resume Upload Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <FileText className="w-5 h-5 text-[#0D9488]" />
              <h2 className="text-lg font-bold text-slate-900">Resume (PDF)</h2>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              Upload a PDF resume (max 5 MB). Employers can view it directly during evaluation.
            </p>

            {profile?.hasResume && (
              <div className="mb-4 p-3 rounded-xl bg-teal-50 border border-teal-200 text-xs text-[#0D9488] font-semibold flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Resume uploaded and attached to your profile</span>
              </div>
            )}

            <form onSubmit={handleUploadResume} className="space-y-3">
              <input
                type="file"
                accept="application/pdf,.pdf"
                onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                className="block w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-teal-50 file:text-[#0D9488] hover:file:bg-teal-100"
              />
              <button
                type="submit"
                disabled={!resumeFile || uploadingResume}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-sm font-semibold"
              >
                <Upload className="w-4 h-4" />
                {uploadingResume ? 'Uploading...' : 'Upload PDF Resume'}
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Job Search Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-[#0D9488]" />
            <h2 className="text-lg font-bold text-slate-900">Find Jobs</h2>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              fetchJobsAndPreviews(keyword, location);
            }}
            className="flex flex-wrap gap-2.5"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Keyword or skill..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>
            <div className="relative">
              <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location..."
                className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
            >
              Search
            </button>
          </form>
        </div>

        {applyError && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
            {applyError}
          </div>
        )}

        {jobs.length === 0 ? (
          <p className="text-sm text-slate-500 py-4">No matching jobs found.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {jobs.map((job) => {
              const preview = matchPreviews[job.id];
              const isApplied = appliedJobIds.has(job.id);
              return (
                <div
                  key={job.id}
                  className="rounded-2xl border border-slate-200 p-5 flex flex-col justify-between bg-slate-50/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-900 text-base">{job.title}</h3>
                        <p className="text-xs text-slate-500">{job.employerName}</p>
                      </div>
                      {preview && (
                        <span className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-[#0D9488] border border-teal-200 text-xs font-bold">
                          <Sparkles className="w-3.5 h-3.5" />
                          Your match: {preview.matchScore}%
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-slate-600 mt-3 line-clamp-2">{job.description}</p>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-3">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {job.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <DollarSign className="w-3.5 h-3.5" /> {job.salary}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> Deadline: {formatDeadline(job.deadline)}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 mt-3.5">
                      {job.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-200 flex justify-end">
                    {isApplied ? (
                      <span className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-200 text-slate-600 text-xs font-semibold">
                        <CheckCircle2 className="w-4 h-4" />
                        Applied
                      </span>
                    ) : (
                      <button
                        onClick={() => handleApply(job.id)}
                        className="px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-sm"
                      >
                        Apply Now
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* My Applications & Skill Gap Feedback */}
      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
        <h2 className="text-lg font-bold text-slate-900 mb-4">My Applications ({applications.length})</h2>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-500">You haven&apos;t applied to any jobs yet.</p>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <div
                key={app.applicationId}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-bold text-slate-900">{app.jobTitle}</h3>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                        app.status === 'ACCEPTED'
                          ? 'bg-emerald-100 text-emerald-700'
                          : app.status === 'REJECTED'
                          ? 'bg-red-100 text-red-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {app.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {app.employerName} • {app.location} • Deadline: {formatDeadline(app.deadline)}
                  </p>

                  {app.missingSkills?.length > 0 && (
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold text-slate-600">Skill Gap:</span>
                      {app.missingSkills.map((skill) => (
                        <span
                          key={skill}
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-red-50 border border-red-200 text-red-700 text-xs font-medium"
                        >
                          {skill}
                          {availableQuizSkills.includes(skill) && (
                            <button
                              type="button"
                              onClick={() => setQuizSkill(skill)}
                              className="underline font-bold text-[#0D9488] hover:text-[#0F766E] ml-1"
                            >
                              Take quiz
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="shrink-0 text-center px-4 py-2.5 rounded-xl bg-teal-50 border border-teal-200">
                  <div className="text-2xl font-extrabold text-[#0D9488] leading-none">
                    {app.matchScore}%
                  </div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 mt-1">
                    Match Score
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {quizSkill && (
        <SkillQuizModal
          skill={quizSkill}
          onClose={() => setQuizSkill(null)}
          onCompleted={handleQuizCompleted}
        />
      )}
    </div>
  );
}
