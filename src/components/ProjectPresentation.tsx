import { useState } from "react";
import { Folder, File, Code, Copy, Check, Presentation, Terminal, Shield, Award, Sparkles, AlertCircle } from "lucide-react";
import { androidProjectTree, AndroidFile } from "../data/androidFiles";

interface InteractionFeedback {
  id: string;
  timestamp: string;
  interactionTitle: string;
  accuracyRating: number;
  scheduleRating: number;
  explanationRating: number;
  comments?: string;
}

interface ProjectPresentationProps {
  currentVoiceLogs: { timestamp: string; text: string; success: boolean }[];
  feedbacks: InteractionFeedback[];
}

export default function ProjectPresentation({ currentVoiceLogs, feedbacks }: ProjectPresentationProps) {
  const [activeTab, setActiveTab] = useState<"pm" | "ide" | "backend">("pm");
  const [selectedFile, setSelectedFile] = useState<AndroidFile | null>(
    androidProjectTree[0]?.children?.[0]?.children?.[0]?.children?.[0]?.children?.[0]?.children?.[0] || null
  );
  const [copied, setCopied] = useState(false);
  const [expandedFolders, setExpandedFolders] = useState<Record<string, boolean>>({
    "MomentumAI-Android": true,
    "app": true,
    "app/src": true,
    "app/src/main": true,
    "app/src/main/java": true,
    "app/src/main/java/com": true,
    "app/src/main/java/com/momentum": true,
    "app/src/main/java/com/momentum/ai": true,
    "app/src/main/java/com/momentum/ai/ui": true,
    "app/src/main/java/com/momentum/ai/ui/viewmodel": true,
    "app/src/main/java/com/momentum/ai/ui/screens": true,
    "app/src/main/java/com/momentum/ai/services": true,
    "FastAPI-Backend": true
  });

  const toggleFolder = (path: string) => {
    setExpandedFolders(prev => ({ ...prev, [path]: !prev[path] }));
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Render file explorer recursively
  const renderTree = (nodes: AndroidFile[]) => {
    return nodes.map(node => {
      const isFolder = node.type === "folder";
      const isExpanded = expandedFolders[node.path];

      return (
        <div key={node.path} className="pl-3 font-mono text-xs text-[#1C1B1F]">
          <div
            className={`flex items-center gap-1.5 py-1.5 px-2 rounded-lg cursor-pointer select-none transition-all ${
              selectedFile?.path === node.path 
                ? "bg-[#E8F0FE] text-[#1A73E8] font-semibold shadow-sm" 
                : "hover:bg-[#F1F3F4] text-[#3C4043]"
            }`}
            onClick={() => {
              if (isFolder) {
                toggleFolder(node.path);
              } else {
                setSelectedFile(node);
              }
            }}
          >
            {isFolder ? (
              <Folder className={`w-3.5 h-3.5 text-[#1A73E8] fill-[#1A73E8]/10 transition-transform ${isExpanded ? "" : "-rotate-90"}`} />
            ) : (
              <File className="w-3.5 h-3.5 text-[#5F6368]" />
            )}
            <span className="truncate">{node.name}</span>
          </div>

          {isFolder && isExpanded && node.children && (
            <div className="border-l border-[#E0E0E0] ml-2.5 pl-1.5 my-0.5">
              {renderTree(node.children)}
            </div>
          )}
        </div>
      );
    });
  };

  return (
    <div id="presentation-root" className="flex flex-col h-full bg-[#F8F9FA] border-r border-[#E0E0E0] text-[#1C1B1F] overflow-hidden">
      {/* Tab Selectors */}
      <div className="flex bg-white border-b border-[#E0E0E0] px-4 pt-3 gap-2 shrink-0 shadow-sm">
        <button
          onClick={() => setActiveTab("pm")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 rounded-t transition-all ${
            activeTab === "pm"
              ? "border-[#1A73E8] bg-[#F1F3F4]/50 text-[#1A73E8] font-bold"
              : "border-transparent text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA]"
          }`}
        >
          <Presentation className="w-4 h-4" />
          Product Specification
        </button>
        <button
          onClick={() => setActiveTab("ide")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 rounded-t transition-all ${
            activeTab === "ide"
              ? "border-[#1A73E8] bg-[#F1F3F4]/50 text-[#1A73E8] font-bold"
              : "border-transparent text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA]"
          }`}
        >
          <Code className="w-4 h-4" />
          Android Studio IDE
        </button>
        <button
          onClick={() => setActiveTab("backend")}
          className={`flex items-center gap-1.5 px-4 py-2 text-sm font-medium border-b-2 rounded-t transition-all ${
            activeTab === "backend"
              ? "border-[#1A73E8] bg-[#F1F3F4]/50 text-[#1A73E8] font-bold"
              : "border-transparent text-[#5F6368] hover:text-[#1A73E8] hover:bg-[#F8F9FA]"
          }`}
        >
          <Terminal className="w-4 h-4" />
          API Contracts & Rules
        </button>
      </div>

      {/* Tab Contents */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === "pm" && (
          <div className="max-w-3xl mx-auto space-y-8">
            {/* Header */}
            <div className="border-b border-[#E0E0E0] pb-6">
              <div className="flex items-center gap-2 text-[#1A73E8] mb-2">
                <Award className="w-6 h-6" />
                <span className="text-xs font-bold uppercase tracking-wider">Google AI Hackathon PM Proposal</span>
              </div>
              <h1 className="text-3xl font-extrabold tracking-tight text-[#1C1B1F]">
                Momentum AI
              </h1>
              <p className="text-[#5F6368] text-base mt-1">From Intention to Execution — An Autonomous Productivity Companion</p>
            </div>

            {/* Problem & Vision Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-[#FCE8E6] p-5 rounded-[24px] border border-[#F8C4C4] shadow-sm">
                <h3 className="text-[#EA4335] font-bold text-sm flex items-center gap-1.5 mb-2">
                  <AlertCircle className="w-4 h-4" />
                  Product Problem
                </h3>
                <p className="text-xs text-[#5F6368] leading-relaxed font-medium">
                  Students and professionals miss critical deadlines not because they forget, but because standard reminder apps only nag them. Reminders are ignored, tasks accumulate, stress peaks, and <strong className="text-[#1C1B1F]">execution fails</strong>.
                </p>
              </div>
              <div className="bg-[#E8F0FE] p-5 rounded-[24px] border border-[#1A73E8]/30 shadow-sm">
                <h3 className="text-[#1A73E8] font-bold text-sm flex items-center gap-1.5 mb-2">
                  <Sparkles className="w-4 h-4" />
                  Product Vision
                </h3>
                <p className="text-xs text-[#5F6368] leading-relaxed font-medium">
                  Momentum AI acts as an autonomous Chief of Staff. Instead of acting as a passive chatbot, it constantly monitors workloads, schedules protected study blocks, and provides a dynamic execution health score.
                </p>
              </div>
            </div>

            {/* Core Agentic Pipeline Flow */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] shadow-sm">
              <h3 className="text-sm font-bold text-[#1A73E8] mb-4 flex items-center gap-1.5">
                <Award className="w-4 h-4" />
                Cognitive Execution Loop (Observe → Plan → Schedule)
              </h3>
              <div className="flex flex-col gap-4 relative pl-4 before:content-[''] before:absolute before:left-1.5 before:top-2 before:bottom-2 before:w-[2px] before:bg-gradient-to-b before:from-[#1A73E8] before:to-[#34A853]">
                <div className="relative">
                  <div className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full bg-[#1A73E8] border-2 border-white shadow-sm" />
                  <h4 className="text-xs font-bold text-[#1C1B1F] uppercase">1. Voice-First Intent Extraction</h4>
                  <p className="text-xs text-[#5F6368] mt-0.5">The user speaks naturally. The Voice Understanding Module maps intent to tasks, estimates required hours, and determines dates.</p>
                </div>
                <div className="relative mt-1">
                  <div className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full bg-[#EA4335] border-2 border-white shadow-sm" />
                  <h4 className="text-xs font-bold text-[#1C1B1F] uppercase">2. Milestone Deconstruction & Effort Scaling</h4>
                  <p className="text-xs text-[#5F6368] mt-0.5">The Planning Module expands tasks into manageable sub-milestones, checking for cognitive bottlenecks and effort limitations.</p>
                </div>
                <div className="relative mt-1">
                  <div className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full bg-[#FBBC04] border-2 border-white shadow-sm" />
                  <h4 className="text-xs font-bold text-[#1C1B1F] uppercase">3. Calendar Constraint Optimization</h4>
                  <p className="text-xs text-[#5F6368] mt-0.5">The Calendar Engine checks existing appointments, isolates empty windows, and creates un-interruptible focused work schedules.</p>
                </div>
                <div className="relative mt-1">
                  <div className="absolute -left-5 top-1 w-3.5 h-3.5 rounded-full bg-[#34A853] border-2 border-white shadow-sm" />
                  <h4 className="text-xs font-bold text-[#1C1B1F] uppercase">4. Momentum Score Tracking & Recovery</h4>
                  <p className="text-xs text-[#5F6368] mt-0.5">If progress drifts (e.g., missed focus blocks), the Momentum Score falls below 60, triggering the Recovery Module to automatically re-balance workload.</p>
                </div>
              </div>
            </div>

            {/* Explainable AI Framework */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-[#1A73E8] flex items-center gap-1.5">
                <Presentation className="w-4 h-4" />
                Explainable AI ("Why?") Design
              </h3>
              <p className="text-xs text-[#5F6368] leading-relaxed">
                A primary barrier to AI trust in productivity is unexplained task shifts. Every scheduling decision or priority shift in Momentum AI is backed by a user-centric <strong className="text-[#1C1B1F]">Why?</strong> argument, showing exact logical trade-offs without revealing technical prompt syntax.
              </p>
              <div className="border border-[#E0E0E0] bg-[#F8F9FA] p-4 rounded-xl">
                <div className="text-[10px] font-bold text-[#1A73E8] uppercase tracking-wider mb-1">Interactive Example</div>
                <div className="text-xs text-[#1C1B1F] italic font-medium">"Pay Electricity Bill rescheduled to tonight."</div>
                <div className="text-xs text-[#5F6368] mt-2 pl-3 border-l-2 border-[#1A73E8]">
                  <strong className="text-[#1C1B1F]">Why?</strong> This utility payment is due tonight. Completing this 10-minute task now avoids a high service disruption penalty and frees up your busy Thursday morning calendar for deep-focus academic objectives.
                </div>
              </div>
            </div>

            {/* Momentum Score Math Formula */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-3">
              <h3 className="text-sm font-bold text-[#1A73E8]">
                The Momentum Score Formula
              </h3>
              <p className="text-xs text-[#5F6368] leading-relaxed">
                The Execution Health Score is computed deterministically in the Android ViewModel to evaluate performance stability:
              </p>
              <div className="bg-[#F8F9FA] p-4 rounded-xl font-mono text-center text-xs text-[#1A73E8] font-bold border border-[#E0E0E0]">
                Score = 50 + [40 × (T_completed / T_total)] - [15 × Critical_Overdue] - [5 × Unscheduled_Effort_Hours]
              </div>
              <ul className="text-[11px] text-[#5F6368] space-y-1.5 pl-4 list-disc">
                <li><strong className="text-[#1C1B1F]">Base Weight (50)</strong>: Core baseline to maintain a stable positive inertia.</li>
                <li><strong className="text-[#1C1B1F]">Completion Ratio (40 pts)</strong>: Proportional to active progress.</li>
                <li><strong className="text-[#1C1B1F]">Overdue Penalty (15 pts per task)</strong>: Immediate penalty for high-risk critical deadlines.</li>
                <li><strong className="text-[#1C1B1F]">Calendar Gap Penalty (5 pts per hour)</strong>: Warns the user of major tasks lacking protected focus blocks.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === "ide" && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 h-[550px]">
            {/* File explorer sidebar */}
            <div className="md:col-span-4 bg-white rounded-[24px] border border-[#E0E0E0] p-4 overflow-y-auto shadow-sm">
              <div className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider mb-2 px-1">
                Project Files
              </div>
              {renderTree(androidProjectTree)}
            </div>

            {/* Code viewer pane */}
            <div className="md:col-span-8 bg-[#1E1E1E] rounded-[24px] border border-[#E0E0E0] overflow-hidden flex flex-col shadow-md">
              {selectedFile ? (
                <>
                  <div className="bg-[#2D2D2D] px-4 py-2.5 flex justify-between items-center border-b border-[#3D3D3D]">
                    <span className="font-mono text-[11px] text-[#34A853] font-bold">
                      {selectedFile.name}
                    </span>
                    <button
                      onClick={() => copyCode(selectedFile.content || "")}
                      className="text-xs text-gray-300 hover:text-white flex items-center gap-1 bg-white/10 px-2.5 py-1 rounded-lg transition-all border border-white/5 hover:bg-white/20"
                    >
                      {copied ? <Check className="w-3 h-3 text-[#34A853]" /> : <Copy className="w-3 h-3" />}
                      {copied ? "Copied" : "Copy"}
                    </button>
                  </div>
                  <pre className="flex-1 p-4 overflow-auto font-mono text-[10px] text-gray-200 leading-relaxed bg-[#151515] select-text">
                    <code>{selectedFile.content}</code>
                  </pre>
                </>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-500 gap-2">
                  <Code className="w-12 h-12 text-slate-700" />
                  <span className="text-xs">Select a file from the explorer to inspect Kotlin code.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "backend" && (
          <div className="max-w-3xl mx-auto space-y-6">
            <h2 className="text-xl font-bold text-[#1A73E8]">API Contracts & Access Architectures</h2>
            <p className="text-xs text-[#5F6368]">
              Momentum AI connects its client-side Android application to robust server-side processing, protecting secrets and API key strings.
            </p>

            {/* FastAPI Contract */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#1C1B1F] flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-[#1A73E8]" />
                FastAPI Processing Endpoint Contract
              </h3>
              <p className="text-xs text-[#5F6368]">
                Exposes `/api/process-voice` as a POST interface which executes the complete reasoning chain using Pydantic schemas.
              </p>
              <div className="bg-[#F8F9FA] p-4 rounded-xl font-mono text-[11px] text-[#3C4043] border border-[#E0E0E0]">
                <span className="text-[#34A853] font-bold">POST</span> /api/process-voice<br/>
                Request payload: <span className="text-[#1A73E8] font-semibold">{"{ \"text\": \"spoken query string\" }"}</span><br/><br/>
                Expected JSON response matching: <span className="text-[#1A73E8] font-semibold">VoiceUnderstandingResponse</span>
              </div>
            </div>

            {/* Firestore Schema */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] space-y-3 shadow-sm">
              <h3 className="text-sm font-bold text-[#1C1B1F] flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-[#1A73E8]" />
                Firebase Firestore Document Schema
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="border border-[#E0E0E0] bg-[#F8F9FA] p-4 rounded-xl">
                  <div className="font-bold text-xs text-[#1C1B1F] mb-1">Collection: users_momentum</div>
                  <pre className="font-mono text-[10px] text-[#5F6368]">
{`{
  "userId": "String",
  "momentumScore": "Integer",
  "completionProbability": "Integer",
  "overallRisk": "String (Low/Medium/High)",
  "recoveryActive": "Boolean"
}`}
                  </pre>
                </div>
                <div className="border border-[#E0E0E0] bg-[#F8F9FA] p-4 rounded-xl">
                  <div className="font-bold text-xs text-[#1C1B1F] mb-1">Subcollection: tasks</div>
                  <pre className="font-mono text-[10px] text-[#5F6368]">
{`{
  "taskId": "String",
  "title": "String",
  "deadline": "String",
  "priority": "String (High/Critical)",
  "estimatedEffort": "Integer (Minutes)",
  "completed": "Boolean",
  "milestones": "Array[String]",
  "priorityScore": "Integer",
  "why": "String (Explainable AI)"
}`}
                  </pre>
                </div>
              </div>

              {/* Added Feedback subcollection schema */}
              <div className="border border-[#E0E0E0] bg-[#F8F9FA] p-4 rounded-xl mt-4">
                <div className="font-bold text-xs text-[#1C1B1F] mb-1">Collection: interaction_feedback</div>
                <p className="text-[10px] text-gray-500 mb-2">Used for continuous reinforcement learning and prompt safety feedback evaluation.</p>
                <pre className="font-mono text-[10px] text-[#5F6368]">
{`{
  "feedbackId": "String (Primary Key)",
  "timestamp": "String (Timestamp)",
  "interactionTitle": "String (Associated task or recommendation)",
  "accuracyRating": "Integer (1-5)",
  "scheduleRating": "Integer (1-5)",
  "explanationRating": "Integer (1-5)",
  "comments": "String (Optional free text)"
}`}
                </pre>
              </div>
            </div>

            {/* Live Firestore Query Console Audit */}
            <div className="bg-white p-6 rounded-[24px] border border-[#E0E0E0] space-y-3 shadow-sm">
              <div className="flex justify-between items-center">
                <h3 className="text-sm font-bold text-[#1C1B1F] flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#34A853] rounded-full animate-ping" />
                  Live Firestore interaction_feedback Query Viewer
                </h3>
                <span className="text-[9px] bg-slate-100 px-2 py-0.5 rounded font-mono font-bold text-slate-600">Active Listener</span>
              </div>
              <p className="text-xs text-[#5F6368]">
                Real-time synchronized data reflecting documents written directly into the Firebase Firestore database on Cloud Run.
              </p>

              {feedbacks && feedbacks.length > 0 ? (
                <div className="space-y-3 max-h-[300px] overflow-y-auto border border-gray-100 rounded-xl p-3 bg-slate-50">
                  {feedbacks.map((item) => (
                    <div key={item.id} className="bg-white p-4 rounded-xl border border-gray-200 text-xs space-y-2 shadow-xs font-mono">
                      <div className="flex justify-between items-start border-b border-gray-100 pb-1.5">
                        <span className="text-blue-600 font-bold font-sans">Document: {item.id}</span>
                        <span className="text-gray-400 text-[10px]">{item.timestamp}</span>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-gray-700">
                        <div>
                          <strong>Linked Interaction:</strong> <span className="text-gray-600 font-sans">{item.interactionTitle}</span>
                        </div>
                        <div className="flex flex-col gap-0.5 bg-gray-50 p-2 rounded">
                          <span className="font-bold text-[#1A73E8] text-[9px] uppercase font-sans">Ratings:</span>
                          <span>Accuracy: <strong className="text-amber-500">{item.accuracyRating}/5</strong></span>
                          <span>Schedule Relevance: <strong className="text-amber-500">{item.scheduleRating}/5</strong></span>
                          <span>Explanation Helpfulness: <strong className="text-amber-500">{item.explanationRating}/5</strong></span>
                        </div>
                      </div>
                      {item.comments && (
                        <div className="text-[11px] text-gray-500 bg-gray-50 p-2 rounded italic font-sans">
                          <strong>Comments:</strong> "{item.comments}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[#F8F9FA] border border-[#E0E0E0] p-6 rounded-xl text-center text-xs text-[#5F6368] italic">
                  No Firestore entries recorded yet. Click the "Why?" button on any task in the phone emulator, rate the interaction using the stars, and submit to populate this real-time audit window!
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer System Console */}
      <div className="shrink-0 bg-white border-t border-[#E0E0E0] p-4 flex items-center justify-between text-xs font-mono text-[#5F6368] shadow-inner">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-[#34A853] animate-pulse" />
          <span>Android Virtual Simulator Console active</span>
        </div>
        <div className="text-[10px] text-[#9AA0A6]">
          Last Speech Process: {currentVoiceLogs[0]?.text ? `"${currentVoiceLogs[0].text.substring(0, 30)}..."` : "None"}
        </div>
      </div>
    </div>
  );
}
