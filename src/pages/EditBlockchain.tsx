// EditBlockchain.tsx - UPDATED FOR LOCAL FLASK
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Lock, AlertCircle, CheckCircle, Server } from "lucide-react";
import { toast } from "sonner";
import { blockchainAPI } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// Valid universities from your Flask AUTHORIZED_NODES
const VALID_UNIVERSITIES = [
  "AIIMS", "IITB", "IITD", "IITK", "IITM", "IITKGP", "IITR", "IITG", 
  "IITBH", "IISc", "IISER", "NITK", "NITR", "NITW", "NITD", "NITJ", 
  "NITC", "NITP", "NITM", "NITG", "BITS", "IIIT-H", "IIIT-B", 
  "IIIT-D", "IIIT-NR", "ISI", "TIFR", "JNU", "DU", "AMU", "BHU", 
  "PU", "AU", "CU", "MU", "GU", "RU", "SU", "TU", "VIT", "SRM", 
  "MIT", "SNU", "Ashoka", "OPJGU", "JGU", "IGNOU", "IIM-A", "IIM-B", 
  "IIM-C", "IIM-L"
];

export default function EditBlockchain() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [formData, setFormData] = useState({
    studentId: "",
    course: "",
    credits: "",
    creator: "",
  });
  const [isValidUniversity, setIsValidUniversity] = useState(true);

  // Initialize with user's university if they're not admin
  useEffect(() => {
    if (user) {
      const isAdmin = user === 'admin' || user === 'university_A' || user === 'university_B';
      
      if (isAdmin) {
        setFormData(prev => ({
          ...prev,
          creator: "IITB"
        }));
      } else {
        // For non-admin users, use their username if it's a valid university
        const userAsUniversity = user.toUpperCase();
        if (VALID_UNIVERSITIES.includes(userAsUniversity)) {
          setFormData(prev => ({
            ...prev,
            creator: userAsUniversity
          }));
        }
      }
      
      setIsValidUniversity(true);
    }
  }, [user]);

  // Test connection to Flask
  useEffect(() => {
    const testConnection = async () => {
      try {
        const response = await fetch("http://localhost:5000/");
        if (response.ok) {
          setIsConnected(true);
        } else {
          setIsConnected(false);
        }
      } catch (error) {
        setIsConnected(false);
        console.error("Connection test failed:", error);
      }
    };
    
    testConnection();
  }, []);

  const validateUniversity = (university: string) => {
    return VALID_UNIVERSITIES.includes(university.toUpperCase());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.studentId.trim()) {
      toast.error("Student ID is required");
      return;
    }
    if (!formData.course.trim()) {
      toast.error("Course name is required");
      return;
    }
    if (!formData.credits || Number(formData.credits) <= 0) {
      toast.error("Credits must be greater than 0");
      return;
    }
    if (!formData.creator.trim()) {
      toast.error("University is required");
      return;
    }
    
    if (!validateUniversity(formData.creator)) {
      toast.error(`University must be an authorized node. Select from the list.`);
      return;
    }

    setIsSubmitting(true);
    try {
      console.log("🔄 Submitting block to Flask:", formData);
      
      const result = await blockchainAPI.addBlock({
        student_id: formData.studentId.trim(),
        course: formData.course.trim(),
        credits: Number(formData.credits),
        creator: formData.creator.trim(),
      });
      
      console.log("✅ Block added:", result);
      toast.success(result.message);
      
      // Clear form but keep the university
      setFormData({
        studentId: "",
        course: "",
        credits: "",
        creator: formData.creator, // Keep the selected university
      });
      
      // Navigate to blockchain page after short delay
      setTimeout(() => {
        navigate("/blockchain");
      }, 1000);
      
    } catch (error: any) {
      console.error("❌ Error adding block:", error);
      
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        toast.error("Connection Error: Flask server not running on port 5000");
        setIsConnected(false);
      } else if (error.message.includes('not authorized')) {
        toast.error(`Unauthorized: "${formData.creator}" is not in the authorized nodes list`);
      } else {
        toast.error(`Failed: ${error.message}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreatorChange = (value: string) => {
    const uppercaseValue = value.toUpperCase();
    setFormData({ ...formData, creator: uppercaseValue });
    setIsValidUniversity(validateUniversity(uppercaseValue));
  };

  const retryConnection = () => {
    setIsConnected(true);
    toast.info("Retrying connection...");
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8 space-y-4 animate-fade-in">
          <h1 className="text-4xl font-bold text-foreground">Add Blockchain Record</h1>
          <p className="text-muted-foreground">
            Add new academic credit records to the blockchain via Flask backend
          </p>
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className="text-muted-foreground">
              Logged in as: <span className="font-medium text-foreground">{user}</span>
            </div>
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${isConnected ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
              {isConnected ? 'Connected to Flask' : 'Disconnected'}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Server className="h-3 w-3" />
              <span>http://localhost:5000</span>
            </div>
          </div>
        </div>

        {/* Connection Warning */}
        {!isConnected && (
          <div className="mb-6 animate-fade-in">
            <div className="p-4 border border-red-300 bg-red-50 dark:bg-red-950/20 dark:border-red-800 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-900 dark:text-red-100 mb-1">Flask Server Not Running</h3>
                  <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                    Cannot connect to Flask backend at http://localhost:5000
                  </p>
                  <div className="space-y-1">
                    <p className="text-xs text-red-600 dark:text-red-400">
                      <strong>To start Flask:</strong>
                    </p>
                    <code className="block text-xs bg-red-100 dark:bg-red-900/50 px-3 py-2 rounded mt-1 font-mono">
                      python sampbc.py
                    </code>
                  </div>
                  <Button 
                    onClick={retryConnection} 
                    size="sm" 
                    className="mt-3 bg-red-500 hover:bg-red-600 text-white"
                  >
                    Retry Connection
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Form */}
        <Card className="p-6 animate-fade-in">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="studentId">
                Student ID <span className="text-red-500">*</span>
              </Label>
              <Input
                id="studentId"
                type="text"
                placeholder="e.g., STU001, S12345, 2024CS001"
                value={formData.studentId}
                onChange={(e) =>
                  setFormData({ ...formData, studentId: e.target.value })
                }
                required
                disabled={isSubmitting || !isConnected}
                className="font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Unique identifier for the student
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="course">
                Course Name <span className="text-red-500">*</span>
              </Label>
              <Input
                id="course"
                type="text"
                placeholder="e.g., Computer Science 101, Mathematics, Physics"
                value={formData.course}
                onChange={(e) =>
                  setFormData({ ...formData, course: e.target.value })
                }
                required
                disabled={isSubmitting || !isConnected}
              />
              <p className="text-xs text-muted-foreground">
                Full course name as it should appear on transcript
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="credits">
                Credits <span className="text-red-500">*</span>
              </Label>
              <Input
                id="credits"
                type="number"
                placeholder="e.g., 3, 4, 1.5"
                min="0.5"
                max="10"
                step="0.5"
                value={formData.credits}
                onChange={(e) =>
                  setFormData({ ...formData, credits: e.target.value })
                }
                required
                disabled={isSubmitting || !isConnected}
              />
              <p className="text-xs text-muted-foreground">
                Number of credits earned (0.5 to 10)
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="creator">
                University / Creator Node <span className="text-red-500">*</span>
                {!isValidUniversity && (
                  <span className="ml-2 text-sm text-red-500">(Select from list)</span>
                )}
              </Label>
              <Select
                value={formData.creator}
                onValueChange={handleCreatorChange}
                disabled={isSubmitting || !isConnected}
              >
                <SelectTrigger className={isValidUniversity ? "" : "border-red-500"}>
                  <SelectValue placeholder="Select a university..." />
                </SelectTrigger>
                <SelectContent>
                  {VALID_UNIVERSITIES.sort().map((uni) => (
                    <SelectItem key={uni} value={uni}>
                      {uni}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">
                Authorized university that will create this block
              </p>
            </div>

            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={isSubmitting || !isConnected || !isValidUniversity}
            >
              {isSubmitting ? (
                <>
                  <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                  Adding to Blockchain...
                </>
              ) : !isConnected ? (
                <>
                  <AlertCircle className="mr-2 h-5 w-5" />
                  Flask Server Offline
                </>
              ) : (
                <>
                  <Plus className="mr-2 h-5 w-5" />
                  Add Block to Blockchain
                </>
              )}
            </Button>
          </form>
        </Card>

        {/* Info Card */}
        <Card className="p-6 mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-950/20 dark:to-cyan-950/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
              <CheckCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                  Connection Information
                </p>
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  This form connects to your local Flask backend running on port 5000.
                </p>
              </div>
              
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Server className="h-3 w-3 text-blue-600" />
                  <code className="text-xs font-mono bg-blue-100 dark:bg-blue-900/30 px-2 py-1 rounded">
                    http://localhost:5000
                  </code>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="h-3 w-3 text-blue-600" />
                  <span className="text-xs text-blue-700 dark:text-blue-300">
                    Blocks are cryptographically hashed with SHA-256
                  </span>
                </div>
              </div>
              
              <div className="pt-2 border-t border-blue-200 dark:border-blue-800">
                <p className="text-xs text-blue-700 dark:text-blue-300">
                  <strong>What happens when you add a block:</strong>
                </p>
                <ul className="text-xs text-blue-700 dark:text-blue-300 mt-1 space-y-1 list-disc pl-4">
                  <li>Block is created with current timestamp</li>
                  <li>Previous hash is linked to the last block</li>
                  <li>Current hash is calculated using SHA-256</li>
                  <li>Block is added to the blockchain</li>
                  <li>Immutability is maintained through cryptographic hashing</li>
                </ul>
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Actions */}
        <div className="flex gap-3 mt-6">
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => navigate("/blockchain")}
          >
            View Blockchain
          </Button>
          <Button 
            variant="outline" 
            className="flex-1"
            onClick={() => {
              setFormData({
                studentId: `TEST-${Date.now().toString().slice(-4)}`,
                course: "Sample Course",
                credits: "3",
                creator: formData.creator || "IITB"
              });
            }}
            disabled={!isConnected}
          >
            Fill Sample Data
          </Button>
        </div>
      </div>
    </div>
  );
}