import * as React from "react";
import { Link, useLocation } from "wouter";
import { 
  HeartPulse, 
  BarChart3, 
  FileText, 
  Map, 
  Menu,
  X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Daily Record", icon: HeartPulse },
  { href: "/charts", label: "Analytics", icon: BarChart3 },
  { href: "/history", label: "History", icon: FileText },
  { href: "/plan", label: "My Plan", icon: Map },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const closeMenu = () => setIsMobileMenuOpen(false);

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 bg-card border-b border-border/50 sticky top-0 z-50 glass-panel">
        <div className="flex items-center space-x-2 text-primary">
          <HeartPulse className="w-6 h-6" />
          <span className="font-display font-bold text-xl tracking-tight">Optimism</span>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
          {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </Button>
      </header>

      {/* Sidebar Navigation */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-40 w-64 bg-card border-r border-border/50 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:relative md:flex flex-col",
        isMobileMenuOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"
      )}>
        <div className="p-6 hidden md:flex items-center space-x-2 text-primary mb-6">
          <div className="p-2 bg-primary/10 rounded-xl">
            <HeartPulse className="w-6 h-6" />
          </div>
          <span className="font-display font-bold text-2xl tracking-tight">Optimism</span>
        </div>

        <nav className="flex-1 px-4 py-6 md:py-0 space-y-2 overflow-y-auto no-scrollbar">
          <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-4 px-2">
            Menu
          </div>
          {NAV_ITEMS.map((item) => {
            const isActive = location === item.href;
            return (
              <Link 
                key={item.href} 
                href={item.href}
                className={cn(
                  "flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium group",
                  isActive 
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/20" 
                    : "text-muted-foreground hover:bg-primary/10 hover:text-primary"
                )}
                onClick={closeMenu}
              >
                <item.icon className={cn("w-5 h-5", isActive ? "text-primary-foreground" : "group-hover:text-primary")} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-4 border-t border-border/50">
          <div className="p-4 bg-primary/5 rounded-xl border border-primary/10">
            <h4 className="font-semibold text-sm text-foreground">Need help?</h4>
            <p className="text-xs text-muted-foreground mt-1 mb-3">Check your personalized plan for strategies.</p>
            <Button asChild variant="outline" className="w-full bg-white/50 text-xs h-8">
              <Link href="/plan" onClick={closeMenu}>View My Plan</Link>
            </Button>
          </div>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 md:hidden transition-opacity"
          onClick={closeMenu}
        />
      )}

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-8 overflow-y-auto">
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out fill-mode-both">
          {children}
        </div>
      </main>
    </div>
  );
}
