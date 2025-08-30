import { Home, Car, User, Menu } from "lucide-react";
import { useLocation } from "wouter";

export function BottomNavigation() {
  const [location] = useLocation();

  const navItems = [
    { icon: Home, label: "HOME", path: "/" },
    { icon: Car, label: "MY PARKING", path: "/my-parking" },
    { icon: User, label: "ACCOUNT", path: "/account" },
    { icon: Menu, label: "MORE", path: "/more" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border" data-testid="bottom-navigation">
      <div className="max-w-sm mx-auto flex">
        {navItems.map((item) => {
          const isActive = location === item.path;
          const Icon = item.icon;
          
          return (
            <button
              key={item.path}
              className={`flex-1 flex flex-col items-center py-2 ${
                isActive ? "text-accent" : "text-muted-foreground"
              }`}
              data-testid={`nav-${item.label.toLowerCase().replace(' ', '-')}`}
            >
              <Icon className="w-5 h-5 mb-1" />
              <span className="text-xs font-medium">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
