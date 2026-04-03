// Blockchain.tsx - UPDATED FOR LOCAL FLASK
import { useState, useEffect, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BlockCard from "@/components/BlockCard";
import { RefreshCw, Search, Loader2, AlertCircle, Link, Server } from "lucide-react";
import { toast } from "sonner";
import { blockchainAPI, Block } from "@/services/api";

export default function Blockchain() {
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [filteredBlocks, setFilteredBlocks] = useState<Block[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<"connected" | "disconnected" | "checking">("checking");

  const fetchChain = useCallback(async () => {
    setIsLoading(true);
    setConnectionStatus("checking");
    try {
      console.log("🔄 Fetching blockchain from Flask backend...");
      const chainData = await blockchainAPI.getChain();
      console.log("📦 Received blocks:", chainData);
      
      // Filter out genesis block (index 0, student_id: "NA")
      const validBlocks = chainData.filter(block => 
        block.student_id !== "NA" && block.index > 0
      );
      
      setBlocks(validBlocks);
      setFilteredBlocks(validBlocks);
      setLastUpdated(new Date());
      setConnectionStatus("connected");
      
      if (validBlocks.length === 0) {
        toast.info("Blockchain is empty. Add your first block!");
      } else {
        toast.success(`Loaded ${validBlocks.length} blocks from Flask`);
      }
    } catch (error: any) {
      console.error("❌ Error fetching chain:", error);
      setConnectionStatus("disconnected");
      
      if (error.message.includes('Failed to fetch')) {
        toast.error("Connection Error: Make sure Flask server is running on port 5000");
      } else {
        toast.error(`Failed to fetch blockchain: ${error.message}`);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    fetchChain();
  }, [fetchChain]);

  // Auto-refresh every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (connectionStatus === "connected") {
        fetchChain();
      }
    }, 30000);
    
    return () => clearInterval(interval);
  }, [fetchChain, connectionStatus]);

  // Search filter
  useEffect(() => {
    if (searchQuery) {
      const filtered = blocks.filter((block) =>
        block.student_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.course.toLowerCase().includes(searchQuery.toLowerCase()) ||
        block.creator.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredBlocks(filtered);
    } else {
      setFilteredBlocks(blocks);
    }
  }, [searchQuery, blocks]);

  const retryConnection = () => {
    setConnectionStatus("checking");
    setTimeout(() => {
      fetchChain();
    }, 500);
  };

  return (
    <div className="min-h-screen pt-24 pb-12 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-foreground">Blockchain View</h1>
              <p className="text-muted-foreground">
                Live blockchain from Flask Backend
              </p>
            </div>
            <div className="text-right">
              <div className="text-sm text-muted-foreground">
                Connected to: Flask Server
              </div>
              {lastUpdated && (
                <div className="text-xs text-muted-foreground">
                  Updated: {lastUpdated.toLocaleTimeString()}
                </div>
              )}
            </div>
          </div>
          
          {/* Connection Info */}
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <div className={`flex items-center gap-2 px-3 py-1.5 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
              connectionStatus === 'checking' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 
              'bg-red-500/10 text-red-500 border border-red-500/20'}`}>
              <div className={`w-2 h-2 rounded-full ${connectionStatus === 'connected' ? 'bg-green-500' : 
                connectionStatus === 'checking' ? 'bg-yellow-500' : 'bg-red-500'} animate-pulse`} />
              {connectionStatus === 'connected' ? 'Connected to Flask' : 
               connectionStatus === 'checking' ? 'Checking connection...' : 
               'Disconnected'}
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
              <Server className="h-3 w-3" />
              <span>http://localhost:5000</span>
            </div>
            <span className="text-muted-foreground">•</span>
            <span className="text-muted-foreground">
              Auto-refreshes every 30 seconds
            </span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 animate-fade-in">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by student ID, course, or university..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <div className="flex gap-2">
            <Button
              onClick={fetchChain}
              disabled={isLoading}
              className="sm:w-auto"
              variant="outline"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Refreshing...
                </>
              ) : (
                <>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh Now
                </>
              )}
            </Button>
            {connectionStatus === 'disconnected' && (
              <Button
                onClick={retryConnection}
                className="sm:w-auto bg-red-500 hover:bg-red-600"
              >
                <Link className="mr-2 h-4 w-4" />
                Reconnect
              </Button>
            )}
          </div>
        </div>

        {/* Stats Bar */}
        <div className="flex flex-wrap gap-4 mb-6 text-sm">
          <div className="px-3 py-2 rounded-lg bg-primary/10 text-primary">
            <span className="font-semibold">Total Blocks:</span> {blocks.length}
          </div>
          <div className="px-3 py-2 rounded-lg bg-blue-500/10 text-blue-500">
            <span className="font-semibold">Showing:</span> {filteredBlocks.length}
            {searchQuery && ` (filtered)`}
          </div>
          {blocks.length > 0 && (
            <div className="px-3 py-2 rounded-lg bg-green-500/10 text-green-500">
              <span className="font-semibold">Latest:</span> Block #{blocks[blocks.length - 1]?.index}
            </div>
          )}
        </div>

        {/* Connection Error Card */}
        {connectionStatus === 'disconnected' && (
          <div className="mb-6 animate-fade-in">
            <div className="p-6 border border-red-300 bg-red-50 dark:bg-red-950/20 dark:border-red-800 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-900 dark:text-red-100 mb-1">Connection Failed</h3>
                  <p className="text-sm text-red-700 dark:text-red-300 mb-3">
                    Unable to connect to Flask backend at http://localhost:5000
                  </p>
                  <div className="space-y-2">
                    <p className="text-xs text-red-600 dark:text-red-400">
                      <strong>To fix this:</strong>
                    </p>
                    <ul className="text-xs text-red-600 dark:text-red-400 list-disc pl-4 space-y-1">
                      <li>Make sure Flask server is running: <code className="bg-red-100 dark:bg-red-900/50 px-1 py-0.5 rounded">python sampbc.py</code></li>
                      <li>Check that no other application is using port 5000</li>
                      <li>Verify Flask is running on http://localhost:5000</li>
                      <li>Check console for CORS errors</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Blocks Grid */}
        {isLoading && blocks.length === 0 && connectionStatus !== 'disconnected' ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
            <p className="text-muted-foreground">Connecting to Flask Backend...</p>
            <p className="text-sm text-muted-foreground mt-2">
              Fetching from: http://localhost:5000
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Make sure Flask server is running on port 5000
            </p>
          </div>
        ) : filteredBlocks.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBlocks.map((block, index) => (
                <div
                  key={`${block.index}-${block.hash}`}
                  style={{ animationDelay: `${index * 50}ms` }}
                  className="animate-fade-in"
                >
                  <BlockCard
                    index={block.index}
                    studentId={block.student_id}
                    course={block.course}
                    credits={block.credits}
                    creator={block.creator}
                    timestamp={block.timestamp}
                    hash={block.hash}
                    prevHash={block.prev_hash}
                  />
                </div>
              ))}
            </div>
            
            {/* Bottom Info */}
            <div className="mt-8 pt-6 border-t border-border text-center">
              <p className="text-sm text-muted-foreground">
                Showing {filteredBlocks.length} of {blocks.length} blocks from Flask Backend
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Connection: {connectionStatus === 'connected' ? '✅ Active' : '⚠️ Issues'}
              </p>
            </div>
          </>
        ) : (
          <div className="text-center py-20">
            {searchQuery ? (
              <>
                <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No blocks found matching "{searchQuery}"
                </p>
                <Button 
                  onClick={() => setSearchQuery("")} 
                  variant="outline"
                >
                  Clear Search
                </Button>
              </>
            ) : connectionStatus === 'disconnected' ? (
              <>
                <AlertCircle className="h-16 w-16 text-red-500/50 mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  Cannot load blockchain due to connection issues
                </p>
                <Button onClick={retryConnection} className="mr-2">
                  <Link className="mr-2 h-4 w-4" />
                  Retry Connection
                </Button>
              </>
            ) : (
              <>
                <AlertCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-4">
                  No blocks in the blockchain yet.
                </p>
                <div className="space-y-3">
                  <p className="text-sm text-muted-foreground">
                    The blockchain is empty. Add your first block from the Edit page!
                  </p>
                  <div className="flex gap-3 justify-center">
                    <Button onClick={fetchChain} variant="outline">
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Check Again
                    </Button>
                    <Button asChild>
                      <a href="/edit">
                        Go to Edit Page
                      </a>
                    </Button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}