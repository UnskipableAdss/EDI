// AuthorizedNodes.tsx - UPDATED WITH AWS INTEGRATION
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Plus, University, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { nodesAPI } from "@/services/api";
import { useAuth } from "@/contexts/AuthContext";

interface Node {
  name: string;
  status: "active" | "inactive";
}

export default function AuthorizedNodes() {
  const { isAuthenticated, user, role } = useAuth();
  const [nodes, setNodes] = useState<Node[]>([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
  });

  const fetchNodes = async () => {
    setIsLoading(true);
    try {
      console.log("Fetching nodes from backend...");
      const nodeNames = await nodesAPI.getNodes();
      console.log("Received nodes:", nodeNames);
      
      // Transform string array to Node objects
      const formattedNodes: Node[] = nodeNames.map(name => ({
        name,
        status: "active" // Default all nodes to active
      }));
      
      setNodes(formattedNodes);
      toast.success(`Loaded ${formattedNodes.length} authorized nodes`);
    } catch (error) {
      console.error("Error fetching nodes:", error);
      toast.error("Failed to fetch nodes. Using static list.");
      // Fallback to static nodes if API fails
      const staticNodes: Node[] = [
        "AIIMS", "IITB", "IITD", "IITK", "IITM", "IITKGP", "IITR", "IITG", 
        "IITBH", "IISc", "IISER", "NITK", "NITR", "NITW", "NITD", "NITJ", 
        "NITC", "NITP", "NITM", "NITG", "BITS", "IIIT-H", "IIIT-B", 
        "IIIT-D", "IIIT-NR", "ISI", "TIFR", "JNU", "DU", "AMU", "BHU", 
        "PU", "AU", "CU", "MU", "GU", "RU", "SU", "TU", "VIT", "SRM", 
        "MIT", "SNU", "Ashoka", "OPJGU", "JGU", "IGNOU", "IIM-A", "IIM-B", 
        "IIM-C", "IIM-L"
      ].map(name => ({ name, status: "active" as const }));
      
      setNodes(staticNodes);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchNodes();
  }, []);

  const handleAddNode = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if user is authenticated and is admin
    if (!isAuthenticated) {
      toast.error("Please login to add nodes");
      return;
    }

    if (role !== 'admin') {
      toast.error("Only administrators can add new nodes");
      return;
    }

    if (!formData.name.trim()) {
      toast.error("Please enter a node name");
      return;
    }

    setIsAdding(true);
    try {
      console.log("Adding node:", formData.name);
      const result = await nodesAPI.addNode(formData.name);
      toast.success(result.message);
      setFormData({ name: "" });
      setShowAddForm(false);
      
      // Refresh the nodes list
      fetchNodes();
    } catch (error: any) {
      console.error("Error adding node:", error);
      toast.error(error.message || "Failed to add node");
    } finally {
      setIsAdding(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-8 space-y-4 animate-fade-in">
          <h1 className="text-4xl font-bold text-foreground">Authorized Nodes</h1>
          <p className="text-muted-foreground">
            Universities and institutions participating in the blockchain network
          </p>
          <div className="text-sm text-muted-foreground">
            Logged in as: <span className="font-medium text-foreground">{user}</span>
            <span className={`ml-3 px-2 py-1 rounded-full text-xs ${
              role === 'admin' 
                ? 'bg-blue-500/10 text-blue-500' 
                : 'bg-green-500/10 text-green-500'
            }`}>
              {role}
            </span>
          </div>
        </div>

        {/* Info Card */}
        <Card className="p-4 mb-6 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-1">
                Node Management Note
              </p>
              <p className="text-xs text-blue-700 dark:text-blue-300">
                Currently using a static list of authorized nodes. To enable dynamic node management, 
                update your AWS Lambda function to support the "addNode" and "getNodes" operations.
              </p>
            </div>
          </div>
        </Card>

        {/* Controls */}
        <div className="flex gap-4 mb-6 animate-fade-in">
          {role === 'admin' && (
            <Button
              onClick={() => setShowAddForm(!showAddForm)}
              disabled={isAdding}
            >
              <Plus className="mr-2 h-4 w-4" />
              {isAdding ? "Processing..." : "Add New Node"}
            </Button>
          )}
          <Button
            onClick={fetchNodes}
            variant="outline"
            disabled={isLoading}
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            {isLoading ? "Refreshing..." : "Refresh List"}
          </Button>
        </div>

        {/* Add Node Form - Admin only */}
        {showAddForm && role === 'admin' && (
          <Card className="p-6 mb-8 animate-fade-in">
            <form onSubmit={handleAddNode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="nodeName">Node Name</Label>
                <Input
                  id="nodeName"
                  type="text"
                  placeholder="e.g., Harvard University, Stanford, etc."
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  required
                  disabled={isAdding}
                />
                <p className="text-xs text-muted-foreground">
                  Enter the name of the university or institution to add as an authorized node
                </p>
              </div>

              <div className="flex gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowAddForm(false)}
                  className="flex-1"
                  disabled={isAdding}
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  className="flex-1"
                  disabled={isAdding}
                >
                  {isAdding ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    "Add Node"
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Nodes Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading nodes...</span>
          </div>
        ) : nodes.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {nodes.map((node, index) => (
              <Card
                key={index}
                className="p-6 hover:border-primary/50 transition-all duration-300 hover:glow-cyan animate-fade-in"
                style={{ animationDelay: `${index * 30}ms` }}
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    <University className="h-6 w-6 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold text-foreground mb-1 truncate">
                      {node.name}
                    </h3>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                          node.status === "active"
                            ? "bg-green-500/10 text-green-500"
                            : "bg-red-500/10 text-red-500"
                        }`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-current" />
                        {node.status}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        Node #{index + 1}
                      </span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-20">
            <University className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground mb-4">
              No authorized nodes found.
            </p>
            <div className="space-y-2">
              <Button onClick={fetchNodes} variant="outline" className="mr-2">
                <RefreshCw className="mr-2 h-4 w-4" />
                Try Again
              </Button>
              {role === 'admin' && (
                <Button onClick={() => setShowAddForm(true)}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add First Node
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Stats Footer */}
        {nodes.length > 0 && (
          <div className="mt-8 pt-6 border-t border-border text-center">
            <p className="text-sm text-muted-foreground">
              Showing <span className="font-semibold text-foreground">{nodes.length}</span> authorized nodes
              {role === 'admin' && " • Only administrators can add new nodes"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}