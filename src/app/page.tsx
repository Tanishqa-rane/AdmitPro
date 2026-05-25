import Link from "next/link";
import { GraduationCap, ArrowRight, CheckCircle, Users, Shield, FileText } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950">
      <header className="border-b border-gray-200/50 dark:border-gray-800/50">
        <div className="mx-auto flex h-14 sm:h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600" />
            <span className="text-base sm:text-xl font-bold text-gray-900 dark:text-white">AdmitPro</span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="inline-flex items-center rounded-lg px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 min-h-[36px]"
            >
              Sign In
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center rounded-lg bg-blue-600 px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-700 min-h-[36px]"
            >
              <span className="hidden xs:inline">Get Started</span>
              <span className="xs:hidden">Sign Up</span>
              <ArrowRight className="ml-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-4 py-16 sm:py-20 sm:px-6 lg:px-8">
          <div className="text-center">
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight text-gray-900 dark:text-white leading-tight">
              Streamline Your
              <span className="block text-blue-600 mt-1">Admission Process</span>
            </h1>
            <p className="mx-auto mt-4 sm:mt-6 max-w-2xl text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-400 px-2">
              A modern, secure, and efficient admission management system for educational institutions.
              Manage applications, track status, and make decisions with ease.
            </p>
            <div className="mt-8 sm:mt-10 flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 px-4 sm:px-0">
              <Link
                href="/signup"
                className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-6 py-3.5 sm:py-3 text-sm font-medium text-white hover:bg-blue-700 shadow-lg shadow-blue-200 dark:shadow-blue-900/30 min-h-[48px] sm:min-h-[44px]"
              >
                Apply Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center justify-center rounded-lg border border-gray-300 px-6 py-3.5 sm:py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 dark:border-gray-600 dark:text-gray-300 dark:hover:bg-gray-800 min-h-[48px] sm:min-h-[44px]"
              >
                Admin Login
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-gray-200/50 dark:border-gray-800/50 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white mb-8 sm:mb-12">
              Everything You Need
            </h2>
            <div className="grid gap-5 sm:gap-8 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
              {[
                { icon: FileText, title: "Online Applications", desc: "Students can submit and manage applications entirely online with an intuitive form interface." },
                { icon: Shield, title: "Secure & Reliable", desc: "Role-based access control, encrypted data, and secure authentication protect sensitive information." },
                { icon: Users, title: "Admin Dashboard", desc: "Comprehensive dashboard with analytics, filtering, and batch operations for administrators." },
                { icon: CheckCircle, title: "Status Tracking", desc: "Real-time application status updates with notifications and detailed remarks." },
                { icon: GraduationCap, title: "Multi-Course Support", desc: "Support for multiple courses and programs with customizable application forms." },
                { icon: BarChart3, title: "Analytics & Reports", desc: "Visual insights with charts, export to CSV, and monthly trends analysis." },
              ].map((feature) => {
                const Icon = feature.icon;
                return (
                  <div key={feature.title} className="rounded-xl border bg-white/50 p-5 sm:p-6 backdrop-blur-sm dark:bg-gray-800/50 dark:border-gray-700 transition-transform duration-200 hover:scale-[1.02]">
                    <div className="mb-3 sm:mb-4 flex h-10 w-10 sm:h-12 sm:w-12 items-center justify-center rounded-lg bg-blue-100 dark:bg-blue-900/30">
                      <Icon className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600 dark:text-blue-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 dark:text-white mb-1.5 sm:mb-2">{feature.title}</h3>
                    <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{feature.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-gray-200/50 dark:border-gray-800/50 py-8">
        <div className="mx-auto max-w-7xl px-4 text-center text-sm text-gray-500 dark:text-gray-400">
          &copy; {new Date().getFullYear()} AdmitPro. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

function BarChart3(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="20" x2="12" y2="10" />
      <line x1="18" y1="20" x2="18" y2="4" />
      <line x1="6" y1="20" x2="6" y2="16" />
    </svg>
  );
}
