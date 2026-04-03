import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Lock, University, User, Shield, Key } from "lucide-react";

export default function Login() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("login");
  const [changePasswordData, setChangePasswordData] = useState({
    oldPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  
  const { login, changePassword, user } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const success = await login(username, password, rememberMe);
    
    if (success) {
      toast.success("Login successful!");
      navigate("/");
    } else {
      toast.error("Invalid credentials. Please check the demo credentials below.");
    }
    
    setIsLoading(false);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (changePasswordData.newPassword !== changePasswordData.confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }
    
    if (changePasswordData.newPassword.length < 3) {
      toast.error("Password must be at least 3 characters long");
      return;
    }

    setIsLoading(true);
    const success = await changePassword(changePasswordData.oldPassword, changePasswordData.newPassword);
    
    if (success) {
      toast.success("Password changed successfully!");
      setChangePasswordData({
        oldPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
      setActiveTab("login");
    } else {
      toast.error("Current password is incorrect");
    }
    
    setIsLoading(false);
  };

  const fillDemoCredentials = (type: 'admin' | 'student') => {
    if (type === 'admin') {
      setUsername('admin');
      setPassword('admin');
    } else {
      setUsername('student1');
      setPassword('student');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-muted px-4">
      <Card className="w-full max-w-md p-8 space-y-6 animate-fade-in">
        {/* Logo */}
        <div className="text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary via-accent to-primary flex items-center justify-center mx-auto">
            <University className="h-8 w-8 text-primary-foreground" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">DBC System</h1>
            <p className="text-sm text-muted-foreground">
              Distributed Blockchain Credits
            </p>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Login</TabsTrigger>
            <TabsTrigger value="change-password">Change Password</TabsTrigger>
          </TabsList>

          {/* Login Tab */}
          <TabsContent value="login" className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="username">Username</Label>
                <Input
                  id="username"
                  type="text"
                  placeholder="Enter your username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                />
              </div>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="rememberMe"
                  checked={rememberMe}
                  onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                />
                <Label htmlFor="rememberMe" className="text-sm font-normal">
                  Remember me
                </Label>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                disabled={isLoading}
              >
                <Lock className="mr-2 h-4 w-4" />
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>
            </form>

            {/* Quick Login Buttons */}
            <div className="grid grid-cols-2 gap-2">
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => fillDemoCredentials('admin')}
                disabled={isLoading}
              >
                <Shield className="mr-2 h-3 w-3" />
                Admin
              </Button>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => fillDemoCredentials('student')}
                disabled={isLoading}
              >
                <User className="mr-2 h-3 w-3" />
                Student
              </Button>
            </div>
          </TabsContent>

          {/* Change Password Tab */}
          <TabsContent value="change-password" className="space-y-4">
            {!user ? (
              <div className="text-center py-4">
                <p className="text-muted-foreground text-sm">
                  Please login first to change your password
                </p>
              </div>
            ) : (
              <form onSubmit={handleChangePassword} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="oldPassword">Current Password</Label>
                  <Input
                    id="oldPassword"
                    type="password"
                    placeholder="Enter current password"
                    value={changePasswordData.oldPassword}
                    onChange={(e) => setChangePasswordData({
                      ...changePasswordData,
                      oldPassword: e.target.value
                    })}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="newPassword">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    placeholder="Enter new password"
                    value={changePasswordData.newPassword}
                    onChange={(e) => setChangePasswordData({
                      ...changePasswordData,
                      newPassword: e.target.value
                    })}
                    required
                    disabled={isLoading}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirmPassword">Confirm New Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    placeholder="Confirm new password"
                    value={changePasswordData.confirmPassword}
                    onChange={(e) => setChangePasswordData({
                      ...changePasswordData,
                      confirmPassword: e.target.value
                    })}
                    required
                    disabled={isLoading}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={isLoading}
                >
                  <Key className="mr-2 h-4 w-4" />
                  {isLoading ? "Changing Password..." : "Change Password"}
                </Button>
              </form>
            )}
          </TabsContent>
        </Tabs>

        {/* Demo Credentials */}
        <div className="space-y-4">
          {/* Admin Credentials */}
          <Card className="p-4 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
            <div className="flex items-center gap-2 mb-2">
              <Shield className="h-4 w-4 text-blue-600" />
              <h3 className="text-sm font-semibold text-blue-900 dark:text-blue-100">Admin Access:</h3>
            </div>
            <div className="text-xs text-blue-700 dark:text-blue-300 space-y-1">
              <div>Full access to all features</div>
              <div>Username: <strong>admin</strong> | Password: <strong>admin</strong></div>
              <div>Username: <strong>university_A</strong> | Password: <strong>password</strong></div>
              <div>Username: <strong>university_B</strong> | Password: <strong>password</strong></div>
            </div>
          </Card>

          {/* Student Credentials */}
          <Card className="p-4 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800">
            <div className="flex items-center gap-2 mb-2">
              <User className="h-4 w-4 text-green-600" />
              <h3 className="text-sm font-semibold text-green-900 dark:text-green-100">Student Access:</h3>
            </div>
            <div className="text-xs text-green-700 dark:text-green-300 space-y-1">
              <div>View blockchain only (read-only)</div>
              <div>Username: <strong>student1</strong> | Password: <strong>student</strong></div>
              <div>Username: <strong>student2</strong> | Password: <strong>student</strong></div>
            </div>
          </Card>
        </div>
      </Card>
    </div>
  );
}