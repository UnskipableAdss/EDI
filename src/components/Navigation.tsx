import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { 
  Home, 
  Link2, 
  Edit, 
  LogOut, 
  User,
  Shield 
} from "lucide-react";

export default function Navigation() {
  const { logout, user, role } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo and Brand */}
          <Link to="/" className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">DBC</span>
            </div>
            <div>
              <h1 className="font-bold text-foreground">Distributed Credits</h1>
              <div className="flex items-center gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full ${
                  role === 'admin' 
                    ? 'bg-blue-500/10 text-blue-500' 
                    : 'bg-green-500/10 text-green-500'
                }`}>
                  {role === 'admin' ? (
                    <Shield className="w-3 h-3 inline mr-1" />
                  ) : (
                    <User className="w-3 h-3 inline mr-1" />
                  )}
                  {role}
                </span>
                <span className="text-xs text-muted-foreground">as {user}</span>
              </div>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex items-center gap-2">
            {/* Home - Always visible */}
            <Button
              asChild
              variant={isActive("/") ? "default" : "ghost"}
              size="sm"
            >
              <Link to="/">
                <Home className="h-4 w-4 mr-2" />
                Home
              </Link>
            </Button>

            {/* Blockchain View - Always visible */}
            <Button
              asChild
              variant={isActive("/blockchain") ? "default" : "ghost"}
              size="sm"
            >
              <Link to="/blockchain">
                <Link2 className="h-4 w-4 mr-2" />
                Blockchain
              </Link>
            </Button>

            {/* Edit Blockchain - Admin only */}
            {role === 'admin' && (
              <Button
                asChild
                variant={isActive("/edit") ? "default" : "ghost"}
                size="sm"
              >
                <Link to="/edit">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Link>
              </Button>
            )}

            {/* Authorized Nodes - Admin only */}
            {role === 'admin' && (
              <Button
                asChild
                variant={isActive("/nodes") ? "default" : "ghost"}
                size="sm"
              >
                <Link to="/nodes">
                  <Shield className="h-4 w-4 mr-2" />
                  Nodes
                </Link>
              </Button>
            )}

            {/* Logout Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={logout}
              className="ml-4"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}