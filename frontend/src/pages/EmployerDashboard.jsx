import { useEffect, useState } from 'react';
import {
  Plus, Briefcase, MapPin, DollarSign, Calendar, Users, BarChart3,
  Award, CheckCircle2, AlertCircle, Eye
} from 'lucide-react';
import {
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, Legend
} from 'recharts';
import api from '../api/axios';
import { formatDeadline } from '../utils/formatDate';
import SkillEvaluationModal from '../components/SkillEvaluationModal';

const STATUS_COLORS = ['#F59E0B', '#10B981', '#EF4444'];

export default function EmployerDashboard() {
  const [activeTab, setActiveTab] = useState('jobs');
  const [jobs, setJobs] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [insights, setInsights] = useState(null);
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [jobForm, setJobForm] = useState({
    title: '',
    requiredSkills: '',
    location: '',
    salary: '',
    experienceRequired: '',
    deadline: '',
    description: ''
  });

  const fetchMyJobs = async () => {
    try {
      const res = await api.get('/jobs/my-jobs');
      setJobs(res.data);
    } catch (err) {
      console.error('Failed to fetch jobs', err);
    }
  };

  const fetchInsights = async () => {
    try {
      const res = await api.get('/insights/employer');
      setInsights(res.data);
    } catch (err) {
      console.error('Failed to fetch insights', err);
    }
  };

  useEffect(() => {
    fetchMyJobs();
  }, []);

  useEffect(() => {
    if (activeTab !== 'insights') return;
    fetchInsights();
    const interval = setInterval(fetchInsights, 5000);
    return () => clearInterval(interval);
  }, [activeTab]);

  const handleCreateJob = async (e) => {
    e.preventDefault();
    setFormError('');
    setSubmitting(true);
    try {
      await api.post('/jobs', jobForm);
      setJobForm({
        title: '',
        requiredSkills: '',
        location: '',
        salary: '',
        experienceRequired: '',
        deadline: '',
        description: ''
      });
      setShowCreateForm(false);
      fetchMyJobs();
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to publish job.';
      const fieldErrs = err.response?.data?.fieldErrors;
      if (fieldErrs) {
        setFormError(Object.values(fieldErrs).join(' '));
      } else {
        setFormError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleViewApplicants = async (job) => {
    setSelectedJob(job);
    setLoadingApplicants(true);
    try {
      const res = await api.get(`/applications/job/${job.id}`);
      setApplicants(res.data);
    } catch (err) {
      console.error('Failed to fetch applicants', err);
    } finally {
      setLoadingApplicants(false);
    }
  };

  const handleStatusUpdated = (updated) => {
    setApplicants((prev) =>
      prev.map((a) => (a.applicationId === updated.applicationId ? updated : a))
    );
    setSelectedApplicant(updated);
    fetchMyJobs();
  };

  const statusChartData = insights
    ? [
        { name: 'Pending', value: insights.statusCounts.pending },
        { name: 'Accepted', value: insights.statusCounts.accepted },
        { name: 'Rejected', value: insights.statusCounts.rejected }
      ]
    : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Employer Dashboard</h1>
          <p className="text-sm text-slate-500 mt-1">
            Manage job postings, evaluate verified skills, and monitor live hiring insights
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
              activeTab === 'jobs'
                ? 'bg-[#0D9488] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Jobs
          </button>
          <button
            onClick={() => setActiveTab('insights')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
              activeTab === 'insights'
                ? 'bg-[#0D9488] text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            Live Insights
            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-700">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              LIVE
            </span>
          </button>
        </div>
      </div>

      {activeTab === 'jobs' ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-slate-900">Your Posted Jobs ({jobs.length})</h2>
            <button
              onClick={() => setShowCreateForm(!showCreateForm)}
              className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold px-4 py-2.5 rounded-xl shadow-sm text-sm transition-colors"
            >
              <Plus className="w-4 h-4" />
              {showCreateForm ? 'Close Form' : '+ Post New Job'}
            </button>
          </div>

          {showCreateForm && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <h3 className="text-base font-bold text-slate-900 mb-4">Create New Job Posting</h3>
              {formError && (
                <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
              <form onSubmit={handleCreateJob} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={jobForm.title}
                    onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })}
                    placeholder="Senior Java Backend Engineer"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Required Skills (comma-separated)
                  </label>
                  <input
                    type="text"
                    required
                    value={jobForm.requiredSkills}
                    onChange={(e) => setJobForm({ ...jobForm, requiredSkills: e.target.value })}
                    placeholder="java, spring boot, sql"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Location</label>
                  <input
                    type="text"
                    required
                    value={jobForm.location}
                    onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })}
                    placeholder="Bengaluru / Remote"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Salary</label>
                  <input
                    type="text"
                    required
                    value={jobForm.salary}
                    onChange={(e) => setJobForm({ ...jobForm, salary: e.target.value })}
                    placeholder="$120,000 - $140,000"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Experience Required</label>
                  <input
                    type="text"
                    required
                    value={jobForm.experienceRequired}
                    onChange={(e) => setJobForm({ ...jobForm, experienceRequired: e.target.value })}
                    placeholder="2-4 years"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Application Deadline</label>
                  <input
                    type="date"
                    required
                    value={jobForm.deadline}
                    onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={jobForm.description}
                    onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })}
                    placeholder="Describe responsibilities, tech stack, and expectations..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div className="md:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="px-6 py-2.5 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white font-semibold text-sm shadow-sm"
                  >
                    {submitting ? 'Publishing...' : 'Publish Job'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Job Cards */}
          {jobs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
              No jobs posted yet. Click &ldquo;+ Post New Job&rdquo; to publish your first opening.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900">{job.title}</h3>
                      <span className="shrink-0 text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-[#0D9488] border border-teal-200">
                        {job.applicantCount} {job.applicantCount === 1 ? 'Applicant' : 'Applicants'}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-4 text-xs text-slate-500 mt-2.5">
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

                    <div className="flex flex-wrap gap-1.5 mt-4">
                      {job.requiredSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-100 flex justify-end">
                    <button
                      onClick={() => handleViewApplicants(job)}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D9488] hover:text-[#0F766E]"
                    >
                      <Users className="w-4 h-4" />
                      View Applicants
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Applicants List for Selected Job */}
          {selectedJob && (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Applicants for {selectedJob.title}
                  </h3>
                  <p className="text-xs text-slate-500">Ranked by verified skill match score</p>
                </div>
                <button
                  onClick={() => setSelectedJob(null)}
                  className="text-sm text-slate-500 hover:text-slate-800"
                >
                  Close
                </button>
              </div>

              {loadingApplicants ? (
                <div className="py-8 flex justify-center">
                  <div className="w-7 h-7 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin" />
                </div>
              ) : applicants.length === 0 ? (
                <p className="text-sm text-slate-500 py-4">No applications received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                        <th className="py-3 pr-4">Candidate</th>
                        <th className="py-3 pr-4">Match Score</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {applicants.map((app) => (
                        <tr key={app.applicationId} className="hover:bg-slate-50">
                          <td className="py-3.5 pr-4">
                            <div className="font-semibold text-slate-900">{app.fullName}</div>
                            <div className="text-xs text-slate-500">{app.email}</div>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-teal-50 text-[#0D9488] font-bold text-xs">
                              {app.matchScore}%
                            </span>
                          </td>
                          <td className="py-3.5 pr-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold ${
                                app.status === 'ACCEPTED'
                                  ? 'bg-emerald-100 text-emerald-700'
                                  : app.status === 'REJECTED'
                                  ? 'bg-red-100 text-red-700'
                                  : 'bg-amber-100 text-amber-700'
                              }`}
                            >
                              {app.status}
                            </span>
                          </td>
                          <td className="py-3.5 text-right">
                            <button
                              onClick={() => setSelectedApplicant(app)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] font-medium text-xs transition-colors"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Evaluate Skills
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </div>
      ) : (
        /* Live Insights Tab */
        <div className="space-y-6">
          <div className="flex items-center justify-between bg-white px-5 py-3.5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500" />
              </span>
              <span className="text-xs font-bold tracking-wider uppercase text-emerald-700">
                LIVE
              </span>
              <span className="text-sm text-slate-600">
                Auto-refreshing hiring metrics every 5 seconds
              </span>
            </div>
          </div>

          {insights && (
            <>
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Total Jobs</span>
                    <Briefcase className="w-4 h-4 text-[#0D9488]" />
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-2">{insights.totalJobs}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Total Applicants</span>
                    <Users className="w-4 h-4 text-[#0D9488]" />
                  </div>
                  <div className="text-3xl font-extrabold text-slate-900 mt-2">{insights.totalApplicants}</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Avg Match Score</span>
                    <Award className="w-4 h-4 text-[#0D9488]" />
                  </div>
                  <div className="text-3xl font-extrabold text-[#0D9488] mt-2">{insights.averageMatchScore}%</div>
                </div>
                <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm">
                  <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
                    <span>Accepted</span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  </div>
                  <div className="text-3xl font-extrabold text-emerald-600 mt-2">
                    {insights.statusCounts.accepted}
                  </div>
                </div>
              </div>

              {/* Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">Applicants Per Job</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={insights.perJobStats}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="title" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="applicantCount" name="Applicants" fill="#0D9488" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">Match Score Distribution</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={insights.scoreDistribution}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="range" tick={{ fontSize: 12 }} />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="count" name="Candidates" fill="#0F766E" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">Top Missing Skills</h3>
                  {insights.topMissingSkills.length === 0 ? (
                    <p className="text-sm text-slate-500">No missing skill gaps recorded yet.</p>
                  ) : (
                    <div className="space-y-3">
                      {insights.topMissingSkills.map((item) => (
                        <div
                          key={item.skill}
                          className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200"
                        >
                          <span className="font-semibold text-sm text-slate-800 capitalize">{item.skill}</span>
                          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200">
                            Missing in {item.count} {item.count === 1 ? 'applicant' : 'applicants'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm">
                  <h3 className="text-base font-bold text-slate-900 mb-4">Application Status Breakdown</h3>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={statusChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={85}
                          paddingAngle={4}
                        >
                          {statusChartData.map((entry, idx) => (
                            <Cell key={entry.name} fill={STATUS_COLORS[idx % STATUS_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      )}

      {selectedApplicant && (
        <SkillEvaluationModal
          applicant={selectedApplicant}
          onClose={() => setSelectedApplicant(null)}
          onStatusUpdated={handleStatusUpdated}
        />
      )}
    </div>
  );
}
