import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Home,
  Users,
  Calendar,
  FileText,
  BookOpen,
  BarChart3,
  Image,
  Settings,
  LogOut,
  GraduationCap,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { authService } from '../../lib/auth';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
}

const navigation = [
  { name: 'Dashboard', href: '/', icon: Home, color: 'text-blue-600' },
  { name: 'Attendance', href: '/attendance', icon: Calendar, color: 'text-green-600' },
  { name: 'Mark List', href: '/marks', icon: FileText, color: 'text-purple-600' },
  { name: 'Student Files', href: '/students', icon: Users, color: 'text-orange-600' },
  { name: 'Teaching Plans', href: '/plans', icon: BookOpen, color: 'text-indigo-600' },
  { name: 'Reports', href: '/reports', icon: BarChart3, color: 'text-pink-600' },
  { name: 'Memory Gallery', href: '/memory', icon: Image, color: 'text-teal-600' },
  { name: 'Settings', href: '/settings', icon: Settings, color: 'text-gray-600' },
];

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  const location = useLocation();
  
  // Safe access to location pathname with fallback
  const currentPath = location?.pathname || '/';
  
  // Safe access to user with null check
  const user = authService?.getCurrentUser() || null;

  const handleLogout = async () => {
    try {
      await authService?.logout();
      window.location.href = '/login';
    } catch (error) {
      console.error('Logout error:', error);
      // Force redirect even if logout fails
      window.location.href = '/login';
    }
  };

  return (
    <div
      className={cn(
        "bg-white border-r border-blue-100 transition-all duration-300 flex flex-col h-full",
        collapsed ? "w-16" : "w-64"
      )}
    >
      {/* Header */}
      <div className="p-4 border-b border-blue-100">
        <div className="flex items-center justify-between">
          <div className={cn("flex items-center", collapsed && "justify-center")}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            {!collapsed && (
              <div className="ml-3">
                <h2 className="text-lg font-semibold text-blue-900">Sunday School</h2>
                <p className="text-xs text-blue-600">Management System</p>
              </div>
            )}
          </div>
          <button
            onClick={onToggle}
            className="p-1.5 rounded-md hover:bg-blue-50 transition-colors"
          >
            {collapsed ? (
              <ChevronRight className="w-4 h-4 text-blue-600" />
            ) : (
              <ChevronLeft className="w-4 h-4 text-blue-600" />
            )}
          </button>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {navigation.map((item) => {
          // Safe comparison with fallback
          const isActive = currentPath === item.href;
          
          return (
            <Link
              key={item.name}
              to={item.href}
              className={cn(
                "flex items-center px-3 py-2.5 text-sm font-medium rounded-lg transition-colors",
                isActive
                  ? "bg-blue-50 text-blue-700 border-r-2 border-blue-600"
                  : "text-gray-600 hover:bg-blue-50 hover:text-blue-700",
                collapsed && "justify-center px-2"
              )}
            >
              <item.icon className={cn("w-5 h-5", item.color)} />
              {!collapsed && <span className="ml-3">{item.name}</span>}
            </Link>
          );
        })}
      </nav>

      {/* User Section */}
      <div className="p-4 border-t border-blue-100">
        {!collapsed && user && (
          <div className="mb-3 px-3 py-2">
            <div className="text-sm font-medium text-gray-900">{user.name || 'User'}</div>
            <div className="text-xs text-gray-500">{user.email || 'No email'}</div>
            <div className="text-xs text-blue-600 capitalize">
              {user.role ? user.role.replace('_', ' ') : 'No role'}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          className={cn(
            "flex items-center w-full px-3 py-2 text-sm font-medium text-red-600 rounded-lg hover:bg-red-50 transition-colors",
            collapsed && "justify-center"
          )}
        >
          <LogOut className="w-5 h-5" />
          {!collapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </div>
  );
}