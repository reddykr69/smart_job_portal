import { useEffect, useState } from 'react';
import {
  Users, Shield, Briefcase, FileCheck2, Award, Search, Plus,
  Edit3, Trash2, FileText, X, Eye, EyeOff, AlertCircle, UserCheck
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { formatDeadline } from '../utils/formatDate';

export default function AdminDashboard() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Create Modal State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createForm, setCreateForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    role: 'SEEKER',
    education: '',
    experienceYears: 0,
    skills: ''
  });
  const [showCreatePwd, setShowCreatePwd] = useState(false);

  // Edit Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({
    fullName: '',
    phone: '',
    role: 'SEEKER',
    education: '',
    experienceYears: 0,
    skills: '',
    newPassword: ''
  });
  const [showEditPwd, setShowEditPwd] = useState(false);
  const [modalError, setModalError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, jobsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/users', {
          params: {
            role: roleFilter === 'ALL' ? undefined : roleFilter,
            search: search.trim() || undefined
          }
        }),
        api.get('/admin/jobs')
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setJobs(jobsRes.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load admin data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAll();
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      await api.post('/admin/users', {
        ...createForm,
        experienceYears: Number(createForm.experienceYears) || 0
      });
      setShowCreateModal(false);
      setCreateForm({
        fullName: '',
        phone: '',
        email: '',
        password: '',
        role: 'SEEKER',
        education: '',
        experienceYears: 0,
        skills: ''
      });
      fetchAll();
    } catch (err) {
      const data = err.response?.data;
      if (data?.fieldErrors) {
        setModalError(Object.values(data.fieldErrors).join(' '));
      } else {
        setModalError(data?.message || 'Failed to create account.');
      }
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (u) => {
    setEditingUser(u);
    setEditForm({
      fullName: u.fullName || '',
      phone: u.phone || '',
      role: u.role,
      education: u.education || '',
      experienceYears: u.experienceYears ?? 0,
      skills: u.skills || '',
      newPassword: ''
    });
    setShowEditPwd(false);
    setModalError('');
  };

  const handleUpdateUser = async (e) => {
    e.preventDefault();
    setModalError('');
    setSaving(true);
    try {
      await api.put(`/admin/users/${editingUser.id}`, {
        ...editForm,
        experienceYears: Number(editForm.experienceYears) || 0,
        newPassword: editForm.newPassword.trim() ? editForm.newPassword : null
      });
      setEditingUser(null);
      fetchAll();
    } catch (err) {
      const data = err.response?.data;
      if (data?.fieldErrors) {
        setModalError(Object.values(data.fieldErrors).join(' '));
      } else {
        setModalError(data?.message || 'Failed to update user.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteUser = async (u) => {
    if (!window.confirm(`Delete account "${u.fullName}" (${u.email})? This cannot be undone.`)) {
      return;
    }
    setError('');
    try {
      await api.delete(`/admin/users/${u.id}`);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete user.');
    }
  };

  const handleDeleteJob = async (job) => {
    if (!window.confirm(`Delete job "${job.title}"? All its applications will also be removed.`)) {
      return;
    }
    setError('');
    try {
      await api.delete(`/admin/jobs/${job.id}`);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete job.');
    }
  };

  const handleViewResume = async (userId) => {
    try {
      const res = await api.get(`/profile/resume/${userId}`, { responseType: 'blob' });
      const blob = new Blob([res.data], { type: 'application/pdf' });
      window.open(URL.createObjectURL(blob), '_blank', 'noopener,noreferrer');
    } catch {
      setError('Unable to load resume PDF.');
    }
  };

  const roleBadgeClass = (role) => {
    if (role === 'ADMIN') return 'bg-purple-100 text-purple-700 border-purple-200';
    if (role === 'EMPLOYER') return 'bg-teal-50 text-[#0D9488] border-teal-200';
    return 'bg-sky-50 text-sky-700 border-sky-200';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200 text-xs font-semibold mb-2">
            <Shield className="w-3.5 h-3.5" />
            Platform Administration
          </div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Portal</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage all user accounts, candidate profiles, credentials, and platform job listings
          </p>
        </div>

        <div className="inline-flex bg-white p-1 rounded-xl border border-slate-200 shadow-sm">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
              activeTab === 'users' ? 'bg-[#0D9488] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4" />
            Accounts &amp; Profiles
          </button>
          <button
            onClick={() => setActiveTab('jobs')}
            className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${
              activeTab === 'jobs' ? 'bg-[#0D9488] text-white' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Briefcase className="w-4 h-4" />
            Platform Jobs ({jobs.length})
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Platform KPI Cards */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Accounts</span>
              <Users className="w-4 h-4 text-[#0D9488]" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalUsers}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Seekers</span>
              <UserCheck className="w-4 h-4 text-sky-600" />
            </div>
            <div className="text-2xl font-extrabold text-sky-700 mt-2">{stats.totalSeekers}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Employers</span>
              <Briefcase className="w-4 h-4 text-[#0D9488]" />
            </div>
            <div className="text-2xl font-extrabold text-[#0D9488] mt-2">{stats.totalEmployers}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Jobs</span>
              <Briefcase className="w-4 h-4 text-slate-500" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalJobs}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Applications</span>
              <FileCheck2 className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{stats.totalApplications}</div>
          </div>
          <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm">
            <div className="flex items-center justify-between text-slate-500 text-xs font-semibold uppercase">
              <span>Verified Skills</span>
              <Award className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-extrabold text-emerald-600 mt-2">{stats.totalVerifiedSkills}</div>
          </div>
        </div>
      )}

      {activeTab === 'users' ? (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          {/* Toolbar */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div className="flex flex-wrap items-center gap-2">
              {['ALL', 'SEEKER', 'EMPLOYER', 'ADMIN'].map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                    roleFilter === r
                      ? 'bg-[#0D9488] text-white border-[#0D9488]'
                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search name or email..."
                    className="pl-9 pr-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold"
                >
                  Search
                </button>
              </form>

              <button
                onClick={() => {
                  setModalError('');
                  setShowCreateModal(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold shadow-sm"
              >
                <Plus className="w-4 h-4" />
                Create Account
              </button>
            </div>
          </div>

          {/* Users Table */}
          {loading ? (
            <div className="py-10 flex justify-center">
              <div className="w-8 h-8 border-4 border-[#0D9488] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">No matching accounts found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <th className="py-3 pr-4">Account</th>
                    <th className="py-3 pr-4">Role</th>
                    <th className="py-3 pr-4">Profile Details</th>
                    <th className="py-3 pr-4">Resume / Verified</th>
                    <th className="py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50/80">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-slate-900">{u.fullName}</div>
                        <div className="text-xs text-slate-500">{u.email}</div>
                        <div className="text-xs text-slate-400">{u.phone}</div>
                      </td>
                      <td className="py-3.5 pr-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${roleBadgeClass(
                            u.role
                          )}`}
                        >
                          {u.role}
                        </span>
                      </td>
                      <td className="py-3.5 pr-4 max-w-xs">
                        {u.role === 'SEEKER' ? (
                          <div className="space-y-1 text-xs text-slate-600">
                            <div>
                              <span className="font-medium text-slate-700">Edu:</span>{' '}
                              {u.education || '—'} ({u.experienceYears ?? 0} yrs)
                            </div>
                            <div className="truncate text-slate-500">
                              <span className="font-medium text-slate-700">Skills:</span>{' '}
                              {u.skills || '—'}
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="py-3.5 pr-4">
                        <div className="flex flex-col gap-1 items-start">
                          {u.hasResume ? (
                            <button
                              onClick={() => handleViewResume(u.id)}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0D9488] hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              View PDF
                            </button>
                          ) : (
                            <span className="text-xs text-slate-400">No resume</span>
                          )}
                          {u.role === 'SEEKER' && (
                            <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              {u.verifiedSkillsCount} verified
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            onClick={() => openEditModal(u)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-teal-50 text-slate-700 hover:text-[#0D9488] text-xs font-semibold transition-colors"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u)}
                            disabled={u.id === currentUser?.id}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 disabled:opacity-40 text-red-600 text-xs font-semibold transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ) : (
        /* Platform Jobs Tab */
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
          <h2 className="text-lg font-bold text-slate-900 mb-4">All Platform Jobs ({jobs.length})</h2>
          {jobs.length === 0 ? (
            <p className="text-sm text-slate-500 py-4">No jobs posted on the platform yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 text-xs uppercase">
                    <th className="py-3 pr-4">Job Title</th>
                    <th className="py-3 pr-4">Employer</th>
                    <th className="py-3 pr-4">Location &amp; Salary</th>
                    <th className="py-3 pr-4">Deadline</th>
                    <th className="py-3 pr-4">Applicants</th>
                    <th className="py-3 text-right">Moderation</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {jobs.map((job) => (
                    <tr key={job.id} className="hover:bg-slate-50">
                      <td className="py-3.5 pr-4">
                        <div className="font-semibold text-slate-900">{job.title}</div>
                        <div className="text-xs text-slate-500">{job.requiredSkills.join(', ')}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-slate-700">{job.employerName}</td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        <div>{job.location}</div>
                        <div className="text-slate-400">{job.salary}</div>
                      </td>
                      <td className="py-3.5 pr-4 text-xs text-slate-600">
                        {formatDeadline(job.deadline)}
                      </td>
                      <td className="py-3.5 pr-4">
                        <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-[#0D9488]">
                          {job.applicantCount}
                        </span>
                      </td>
                      <td className="py-3.5 text-right">
                        <button
                          onClick={() => handleDeleteJob(job)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-xs font-semibold"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete Job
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

      {/* Create Account Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">Create New Account</h2>
              <button
                onClick={() => setShowCreateModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {modalError}
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={createForm.fullName}
                    onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone (10 digits)</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={createForm.phone}
                    onChange={(e) => setCreateForm({ ...createForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488] bg-white"
                  >
                    <option value="SEEKER">SEEKER</option>
                    <option value="EMPLOYER">EMPLOYER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password (min 8 chars)</label>
                <div className="relative">
                  <input
                    type={showCreatePwd ? 'text' : 'password'}
                    required
                    value={createForm.password}
                    onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCreatePwd(!showCreatePwd)}
                    aria-label={showCreatePwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2 text-slate-400 hover:text-slate-600"
                  >
                    {showCreatePwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {createForm.role === 'SEEKER' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Education</label>
                    <input
                      type="text"
                      value={createForm.education}
                      onChange={(e) => setCreateForm({ ...createForm, education: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">Skills</label>
                    <input
                      type="text"
                      placeholder="java, sql"
                      value={createForm.skills}
                      onChange={(e) => setCreateForm({ ...createForm, skills: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
                >
                  {saving ? 'Creating...' : 'Create Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {editingUser && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Edit Account &amp; Profile</h2>
                <p className="text-xs text-slate-500">{editingUser.email}</p>
              </div>
              <button
                onClick={() => setEditingUser(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                {modalError}
              </div>
            )}

            <form onSubmit={handleUpdateUser} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={editForm.fullName}
                    onChange={(e) => setEditForm({ ...editForm, fullName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone (10 digits)</label>
                  <input
                    type="text"
                    required
                    maxLength={10}
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Role</label>
                  <select
                    value={editForm.role}
                    onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488] bg-white"
                  >
                    <option value="SEEKER">SEEKER</option>
                    <option value="EMPLOYER">EMPLOYER</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Experience (Years)</label>
                  <input
                    type="number"
                    min={0}
                    value={editForm.experienceYears}
                    onChange={(e) => setEditForm({ ...editForm, experienceYears: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Education</label>
                <input
                  type="text"
                  value={editForm.education}
                  onChange={(e) => setEditForm({ ...editForm, education: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skills (comma-separated)
                </label>
                <input
                  type="text"
                  value={editForm.skills}
                  onChange={(e) => setEditForm({ ...editForm, skills: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reset Password (optional, min 8 chars)
                </label>
                <div className="relative">
                  <input
                    type={showEditPwd ? 'text' : 'password'}
                    placeholder="Leave blank to keep existing password"
                    value={editForm.newPassword}
                    onChange={(e) => setEditForm({ ...editForm, newPassword: e.target.value })}
                    className="w-full pl-3 pr-10 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#0D9488]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowEditPwd(!showEditPwd)}
                    aria-label={showEditPwd ? 'Hide password' : 'Show password'}
                    className="absolute right-3 top-2 text-slate-400 hover:text-slate-600"
                  >
                    {showEditPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold"
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
