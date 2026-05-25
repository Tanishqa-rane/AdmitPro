"use client";

import { Menu, Bell, User } from "lucide-react";
import { useTheme } from "./theme-provider";
import { Sun, Moon } from "lucide-react";

interface NavbarProps {
  onMenuClick: () => void;
  userName: string;
  userRole: string;
}

export function Navbar({ onMenuClick, userName, userRole }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-30 flex h-14 sm:h-16 items-center gap-2 sm:gap-4 border-b border-gray-200 bg-white/80 backdrop-blur-sm px-3 sm:px-4 lg:px-6 dark:bg-gray-900/80 dark:border-gray-800">
      <button
        onClick={onMenuClick}
        className="flex items-center justify-center rounded-lg p-2.5 text-gray-500 hover:bg-gray-100 lg:hidden dark:hover:bg-gray-800 min-h-[44px] min-w-[44px]"
        aria-label="Open menu"
      >
        <Menu className="h-5 w-5" />
      </button>

      <div className="flex-1" />

      <button
        className="flex items-center justify-center rounded-lg p-2.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 min-h-[44px] min-w-[44px]"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
      </button>

      <button
        onClick={toggleTheme}
        className="flex items-center justify-center rounded-lg p-2.5 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 min-h-[44px] min-w-[44px]"
        aria-label="Toggle theme"
      >
        {theme === "light" ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
      </button>

      <div className="flex items-center gap-2 sm:gap-3 rounded-lg bg-gray-50 px-2 sm:px-3 py-1.5 sm:py-2 dark:bg-gray-800">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-white">
          <User className="h-4 w-4" />
        </div>
        <div className="hidden sm:block min-w-0">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-[120px]">{userName}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{userRole}</p>
        </div>
      </div>
    </header>
  );
}
