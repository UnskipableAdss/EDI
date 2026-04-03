// pages/Debug.tsx - NEW FILE
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { Copy, Check, AlertCircle, ExternalLink } from "lucide-react";
import { blockchainAPI } from "@/services/api";
import { toast } from "sonner";

export default function Debug() {
  const [loading, setLoading] = useState(false);
  const [blocks, setBlocks] = useState<any[]>([]);
  const [copied, setCopied] = useState(false);
  const [form, setForm] = useState({
    studentId: `TEST-${Date.now().toString().slice(-4)}`,
    course: "Debug Test Course",
    credits: "3",
    university: "IITB"
  });

  const testGetChain = async () => {
    setLoading(true);
    try {
      console.log("🧪 Testing getChain...");
      const result = await blockchainAPI.getChain();
      setBlocks(result);
      toast.success(`✅ Success! Got ${result.length} blocks from AWS`);
      console.log("Blocks received:", result);
    } catch (error: any) {
      console.error("❌ getChain error:", error);
      toast.error(`❌ Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testAddBlock = async () => {
    setLoading(true);
    try {
      console.log("🧪 Testing addBlock...", form);
      const result = await blockchainAPI.addBlock({
        student_id: form.studentId,
        course: form.course,
        credits: Number(form.credits),
        creator: form.university
      });
      toast.success(`✅ ${result.message}`);
      console.log("Add result:", result);
      // Refresh blocks
      testGetChain();
    } catch (error: any) {
      console.error("❌ addBlock error:", error);
      toast.error(`❌ Failed: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const copyCurlCommand = () => {
    const curlCommand = `curl -X POST "https://pjtvkkt96k.execute-api.eu-north-1.amazonaws.com/prod/blockchain" \\
  -H 'Content-Type: application/json' \\
  -d '{
    "operation": "addCredit",
    "studentId": "${form.studentId}",
    "course": "${form.course}",
    "credits": ${form.credits},
    "university": "${form.university}",
    "grade": "A"
  }'`;
    
    navigator.clipboard.writeText(curlCommand);
    setCopied(true);
    toast.success("cURL command copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen p-8 bg-gradient-to-b from-background to-muted">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">AWS Lambda Debug Tool</h1>
        <p className="text-muted-foreground mb-8">
          Test your connection to AWS Lambda directly
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column: Test Forms */}
          <div className="space-y-8">
            {/* Test Connection Card */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-blue-500" />
                Connection Status
              </h2>
              <div className="space-y-4">
                <div className="p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                  <p className="text-sm font-medium text-green-600">AWS Endpoint:</p>
                  <code className="text-xs break-all text-green-700">
                    https://pjtvkkt96k.execute-api.eu-north-1.amazonaws.com/prod/blockchain
                  </code>
                </div>
                <Button onClick={testGetChain} disabled={loading} className="w-full">
                  Test Connection to AWS
                </Button>
              </div>
            </Card>

            {/* Add Block Card */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Test Add Block</h2>
              <div className="space-y-4">
                <div>
                  <Label>Student ID</Label>
                  <Input
                    value={form.studentId}
                    onChange={(e) => setForm({...form, studentId: e.target.value})}
                    placeholder="STU001"
                  />
                </div>
                <div>
                  <Label>Course</Label>
                  <Input
                    value={form.course}
                    onChange={(e) => setForm({...form, course: e.target.value})}
                    placeholder="Computer Science"
                  />
                </div>
                <div>
                  <Label>Credits</Label>
                  <Input
                    type="number"
                    value={form.credits}
                    onChange={(e) => setForm({...form, credits: e.target.value})}
                    placeholder="3"
                  />
                </div>
                <div>
                  <Label>University (must be IITB, IITD, etc.)</Label>
                  <Input
                    value={form.university}
                    onChange={(e) => setForm({...form, university: e.target.value.toUpperCase()})}
                    placeholder="IITB"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Valid: IITB, IITD, IITK, IITM, IITKGP, IITR, IITG
                  </p>
                </div>
                <Button onClick={testAddBlock} disabled={loading} className="w-full">
                  {loading ? "Testing..." : "Test Add Block"}
                </Button>
              </div>
            </Card>
          </div>

          {/* Right Column: Results */}
          <div className="space-y-8">
            {/* Results Card */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Test Results</h2>
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-medium">Blocks Retrieved:</h3>
                  <span className="font-bold text-primary">{blocks.length}</span>
                </div>
                
                {blocks.length > 0 && (
                  <div className="space-y-3">
                    <h4 className="font-medium">Latest Blocks:</h4>
                    {blocks.slice(-3).reverse().map((block) => (
                      <div key={block.index} className="p-3 border rounded-lg">
                        <div className="flex justify-between">
                          <span className="font-mono text-sm">#{block.index}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(block.timestamp * 1000).toLocaleTimeString()}
                          </span>
                        </div>
                        <p className="text-sm font-medium">{block.course}</p>
                        <div className="flex justify-between text-xs text-muted-foreground">
                          <span>{block.student_id}</span>
                          <span>{block.creator}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                <div className="pt-4 border-t">
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.location.href = "/blockchain"}
                  >
                    <ExternalLink className="mr-2 h-4 w-4" />
                    Go to Real Blockchain Page
                  </Button>
                </div>
              </div>
            </Card>

            {/* cURL Command Card */}
            <Card className="p-6">
              <h2 className="text-xl font-semibold mb-4">Direct API Test</h2>
              <p className="text-sm text-muted-foreground mb-4">
                Copy this command to test AWS Lambda directly in CloudShell:
              </p>
              <div className="p-3 bg-gray-900 text-gray-100 rounded-lg font-mono text-xs overflow-x-auto">
                curl -X POST "https://pjtvkkt96k.execute-api.eu-north-1.amazonaws.com/prod/blockchain" \<br/>
                &nbsp;&nbsp;-H 'Content-Type: application/json' \<br/>
                &nbsp;&nbsp;-d '{'{'}<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"operation": "addCredit",<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"studentId": "{form.studentId}",<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"course": "{form.course}",<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"credits": {form.credits},<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"university": "{form.university}",<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;"grade": "A"<br/>
                &nbsp;&nbsp;{'}'}'
              </div>
              <Button 
                variant="outline" 
                className="w-full mt-4"
                onClick={copyCurlCommand}
              >
                {copied ? (
                  <>
                    <Check className="mr-2 h-4 w-4" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="mr-2 h-4 w-4" />
                    Copy cURL Command
                  </>
                )}
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}