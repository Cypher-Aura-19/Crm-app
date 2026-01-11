import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { LogOut, Home, Users, Package, Wrench, Menu, X } from 'lucide-react';
import { useState } from 'react';

interface MainLayoutProps {
  children: React.ReactNode;
}

export const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { path: '/dashboard', label: 'Dashboard', icon: Home },
    { path: '/customers', label: 'Customers', icon: Users },
    { path: '/inventory', label: 'Inventory', icon: Package },
    { path: '/jobs', label: 'Jobs', icon: Wrench },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-black overflow-x-hidden">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-64 bg-[#0f0f0f] border-r border-[#1a1a1a] hidden md:block">
        <div className="p-6 border-b border-[#1a1a1a]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-black font-bold text-lg">R</span>
            </div>
            <h1 className="text-xl font-bold text-white">Repair CRM</h1>
          </div>
        </div>
        <nav className="p-4 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                  active
                    ? 'bg-primary text-black font-semibold'
                    : 'text-white/70 hover:bg-[#1a1a1a] hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-[#1a1a1a] bg-[#0f0f0f]">
          <div className="mb-4 px-4 py-3 bg-[#1a1a1a] rounded-lg">
            <p className="font-medium text-white text-sm">{user?.username}</p>
            <p className="text-xs text-white/50 mt-1 truncate">{user?.email}</p>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start border-[#2a2a2a] hover:bg-[#1a1a1a] text-white"
            onClick={handleLogout}
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden bg-[#0f0f0f] border-b border-[#1a1a1a] sticky top-0 z-50">
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-black font-bold text-lg">R</span>
            </div>
            <h1 className="text-xl font-bold text-white">Repair CRM</h1>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-[#1a1a1a]"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
        {mobileMenuOpen && (
          <nav className="p-4 space-y-1 border-t border-[#1a1a1a] bg-[#0f0f0f]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    active
                      ? 'bg-primary text-black font-semibold'
                      : 'text-white/70 hover:bg-[#1a1a1a] hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
            <Button
              variant="outline"
              className="w-full justify-start mt-4 border-[#2a2a2a] hover:bg-[#1a1a1a] text-white"
              onClick={handleLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="md:ml-64 p-4 md:p-6 lg:p-8 bg-black min-h-screen overflow-x-hidden md:w-[calc(100%-16rem)]">
        <div className="w-full">
          {children}
        </div>
      </main>
    </div>
  );
};
