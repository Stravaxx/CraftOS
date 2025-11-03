import React from "react";
import {
  Server,
  Cpu,
  Terminal,
  Puzzle,
  Settings,
  Users,
  Database,
  Home,
  Info,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useI18n } from "../contexts/I18nContext";
import { useTheme } from "../contexts/ThemeContext";

export function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useI18n();
  const { theme } = useTheme();

  const isDark = theme === 'dark';
  const bgColor = isDark ? 'bg-black/30' : 'bg-white/50';
  const textColor = isDark ? 'text-white' : 'text-gray-900';
  const borderColor = isDark ? 'border-white/10' : 'border-gray-200';

  const menuItems = [
    { icon: Home, label: t("nav.dashboard"), path: "/dashboard" },
    { icon: Server, label: t("nav.servers"), path: "/servers" },
    { icon: Cpu, label: t("nav.nodes"), path: "/nodes" },
    { icon: Terminal, label: t("nav.terminal"), path: "/terminal" },
    { icon: Puzzle, label: t("nav.addons"), path: "/addons" },
    { icon: Settings, label: t("nav.settings"), path: "/settings" },
    { icon: Users, label: t("nav.users"), path: "/users" },
    { icon: Database, label: t("nav.database"), path: "/db" },
    { icon: Info, label: t("nav.about"), path: "/about" },
  ];

  return (
    <div className={`fixed left-0 top-0 md:top-16 h-screen md:h-[calc(100vh-4rem)] w-64 backdrop-blur-md ${bgColor} border-r ${borderColor} overflow-y-auto`}>
      <div className="md:hidden p-4 border-b border-white/10">
        <h2 className={`text-xl ${textColor}`}>CraftOS</h2>
      </div>
      <nav className="px-3 py-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            location.pathname === item.path ||
            (item.path === "/servers" &&
              location.pathname.startsWith("/server/"));

          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`
                w-full flex items-center gap-3 px-4 py-3 rounded-lg
                transition-all duration-200 ${textColor}
                ${
                  isActive
                    ? `bg-[var(--theme-color)]/20 border border-[var(--theme-color)]/40 shadow-lg shadow-[var(--theme-color)]/20`
                    : `${isDark ? 'bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white hover:border-white/20' : 'bg-gray-100 border border-gray-200 hover:bg-gray-200'}`
                }
              `}
            >
              <Icon className="w-5 h-5" strokeWidth={2} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}