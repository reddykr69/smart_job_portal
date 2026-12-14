import { Link } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function NotAuthorizedPage() {
  const { user } = useAuth();
  const homePath =
    user?.role === 'ADMIN'
      ? '/admin'
      : user?.role === 'EMPLOYER'
      ? '/employer'
      : '/seeker';

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-slate-200 p-8 text-center">
        <div className="w-14 h-14 rounded-2xl bg-red-50 text-red-600 flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-7 h-7" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 mb-2">Not Authorized</h1>
        <p className="text-slate-600 text-sm mb-6">
          You do not have permission to access this page with your current role ({user?.role}).
        </p>
        <Link
          to={homePath}
          className="inline-flex items-center gap-2 bg-[#0D9488] hover:bg-[#0F766E] text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Go to My Dashboard
        </Link>
      </div>
    </div>
  );
}
