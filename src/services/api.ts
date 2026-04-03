// services/api.ts - UPDATED FOR LOCAL FLASK
export interface Block {
  index: number;
  student_id: string;
  course: string;
  credits: number;
  creator: string;
  timestamp: number;
  hash: string;
  prev_hash: string;
}

// Change this from AWS to your local Flask server
const API_BASE_URL = "http://localhost:5000";

export const blockchainAPI = {
  async getChain(): Promise<Block[]> {
    console.log("🔍 [API] getChain called to local Flask");
    
    try {
      const response = await fetch(`${API_BASE_URL}/chain`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      if (!response.ok) {
        console.error(`❌ [API] HTTP error: ${response.status}`);
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("📊 [API] Flask Response:", data);
      
      console.log(`✅ [API] Received ${data.length} blocks`);
      return data; // Flask returns array directly
      
    } catch (error) {
      console.error("❌ [API] getChain failed:", error);
      throw error;
    }
  },

  async addBlock(blockData: {
    student_id: string;
    course: string;
    credits: number;
    creator: string;
  }): Promise<{ message: string; block?: Block }> {
    console.log("🔍 [API] addBlock called with:", blockData);
    
    try {
      const payload = {
        student_id: blockData.student_id,
        course: blockData.course,
        credits: blockData.credits,
        creator: blockData.creator,
      };
      
      console.log("📦 [API] Sending payload:", payload);
      
      const response = await fetch(`${API_BASE_URL}/add_block`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      
      const data = await response.json();
      console.log("📥 [API] Flask Response:", data);
      
      // Flask returns {message, block}
      return {
        message: data.message,
        block: data.block
      };
      
    } catch (error) {
      console.error("❌ [API] addBlock failed:", error);
      throw error;
    }
  },

  async searchStudent(studentId: string): Promise<Block[]> {
    console.log("🔍 [API] searchStudent called:", studentId);
    
    try {
      const response = await fetch(`${API_BASE_URL}/search/${studentId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await response.json();
      return data;
    } catch (error) {
      console.error("❌ [API] searchStudent failed:", error);
      throw error;
    }
  }
};

export const nodesAPI = {
  async getNodes(): Promise<string[]> {
    console.log("📡 [API] getNodes called");
    
    try {
      const response = await fetch(`${API_BASE_URL}/nodes`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      
      const data = await response.json();
      return data; // Flask returns array directly
    } catch (error) {
      console.error("❌ [API] getNodes failed:", error);
      return []; // Return empty array on error
    }
  },

  async addNode(nodeName: string): Promise<{ message: string }> {
    console.log("📡 [API] addNode called:", nodeName);
    
    try {
      const response = await fetch(`${API_BASE_URL}/add_node`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ node: nodeName }),
      });
      
      const data = await response.json();
      return data;
    } catch (error: any) {
      console.error("❌ [API] addNode failed:", error);
      throw new Error(error.message || "Failed to add node");
    }
  }
};