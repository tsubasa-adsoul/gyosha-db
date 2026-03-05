import { useAuth } from '@/_core/hooks/useAuth';
import { useLocation } from 'wouter';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { LogOut, BarChart3, Users } from 'lucide-react';
import { trpc } from '@/lib/trpc';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export default function AdminLayout({ children }: AdminLayoutProps) {
  const { user, loading, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const { mutate: logoutMutation } = trpc.auth.logout.useMutation();

  // 管理者チェック
  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      setLocation('/');
    }
  }, [user, loading, setLocation]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-slate-600">読み込み中...</div>
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  const handleLogout = async () => {
    logoutMutation(undefined, {
      onSuccess: () => {
        setLocation('/');
      },
    });
  };

  const isAdminPage = location.startsWith('/admin');

  return (
    <div className="flex h-screen bg-slate-100">
      {/* サイドバー */}
      <div className="w-64 bg-slate-900 text-white flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold">管理画面</h2>
          <p className="text-sm text-slate-400 mt-1">{user.name}</p>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          <button
            onClick={() => setLocation('/admin/providers')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location === '/admin/providers'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <Users size={20} />
            <span>業者管理</span>
          </button>

          <button
            onClick={() => setLocation('/admin/analytics')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
              location === '/admin/analytics'
                ? 'bg-blue-600 text-white'
                : 'text-slate-300 hover:bg-slate-800'
            }`}
          >
            <BarChart3 size={20} />
            <span>分析</span>
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <Button
            onClick={handleLogout}
            variant="outline"
            className="w-full justify-center gap-2 text-slate-300 border-slate-700 hover:bg-slate-800"
          >
            <LogOut size={18} />
            ログアウト
          </Button>
        </div>
      </div>

      {/* メインコンテンツ */}
      <div className="flex-1 overflow-auto">
        {children}
      </div>
    </div>
  );
}
