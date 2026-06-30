import { useState, useEffect } from "react";
import PhoneEmulator from "./components/PhoneEmulator";

interface Task {
  id: string;
  title: string;
  deadline: string;
  priority: "High" | "Medium" | "Low" | "Critical";
  estimatedEffort: number;
  completed: boolean;
  category: string;
  milestones: string[];
  completedMilestones?: string[];
  priorityScore: number;
  deadlineRisk: "Low" | "Medium" | "High";
  why: string;
  energyRequirement: "High" | "Medium" | "Low";
  scheduledSlot: string;
  isDelayed: boolean;
  completedAt?: string;
}

interface CalendarEvent {
  id: string;
  title: string;
  start: string;
  end: string;
  isFocusBlock: boolean;
  associatedTaskId?: string;
}

interface InteractionFeedback {
  id: string;
  timestamp: string;
  interactionTitle: string;
  accuracyRating: number;
  scheduleRating: number;
  explanationRating: number;
  comments?: string;
}

interface MilestoneFeedback {
  id: string;
  taskId: string;
  taskTitle: string;
  milestone: string;
  timestamp: string;
  status: "Completed" | "Pending";
  integrityScore: number;
}

interface AppState {
  tasks: Task[];
  calendarEvents: CalendarEvent[];
  momentumScore: number;
  completionProbability: number;
  deadlineRiskOverall: "Low" | "Medium" | "High";
  recentVoiceCommands: { timestamp: string; text: string; success: boolean }[];
  recoveryActive: boolean;
  recoveryPlan: { action: string; why: string; targetTaskId?: string } | null;
  feedbacks: InteractionFeedback[];
  streak: number;
  milestoneFeedback?: MilestoneFeedback[];
}

export default function App() {
  const [dbState, setDbState] = useState<AppState | null>(null);
  const [loading, setLoading] = useState(true);
  const [processingVoice, setProcessingVoice] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);

  // Load state from our Express backend
  const fetchState = async () => {
    try {
      const response = await fetch("/api/state");
      if (!response.ok) {
        throw new Error("Failed to load sandbox database state.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Could not synchronize with the Express backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  const handleToggleTask = async (taskId: string) => {
    if (!dbState) return;
    try {
      // Optimistically update locally by setting completed status
      const updatedTasks = dbState.tasks.map(t => {
        if (t.id === taskId) {
          return { ...t, completed: !t.completed };
        }
        return t;
      });
      setDbState(prev => prev ? { ...prev, tasks: updatedTasks } : null);

      const response = await fetch(`/api/tasks/${taskId}/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          clientTime: new Date().toISOString(),
          timezoneOffset: new Date().getTimezoneOffset()
        })
      });
      if (!response.ok) {
        throw new Error("Failed to sync task status.");
      }
      const data = await response.json();
      setDbState(data);
    } catch (err: any) {
      console.error(err);
      fetchState(); // Revert on failure
    }
  };

  const handleToggleMilestone = async (taskId: string, milestone: string) => {
    if (!dbState) return;
    try {
      // Optimistically update locally
      const updatedTasks = dbState.tasks.map(t => {
        if (t.id === taskId) {
          const completedMilestones = t.completedMilestones || [];
          const index = completedMilestones.indexOf(milestone);
          let newCompleted = [...completedMilestones];
          if (index > -1) {
            newCompleted.splice(index, 1);
          } else {
            newCompleted.push(milestone);
          }
          
          return {
            ...t,
            completedMilestones: newCompleted,
            completed: false // Do not auto-complete; let user tick the main task
          };
        }
        return t;
      });

      setDbState(prev => prev ? { ...prev, tasks: updatedTasks } : null);

      const response = await fetch(`/api/tasks/${taskId}/milestones/toggle`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ milestone })
      });
      if (!response.ok) {
        throw new Error("Failed to sync milestone status.");
      }
      const data = await response.json();
      setDbState(data);
    } catch (err: any) {
      console.error(err);
      fetchState(); // Revert on failure
    }
  };

  const handleSimulateDayEnd = async () => {
    if (!dbState) return;
    setLoading(true);
    try {
      const response = await fetch("/api/streak/simulate-day-end", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) {
        throw new Error("Failed to simulate end of day.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError("Failed to simulate streak updates.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId: string, updatedFields: any) => {
    if (!dbState) return;
    try {
      // Optimistically update locally
      const updatedTasks = dbState.tasks.map(t => {
        if (t.id === taskId) {
          return { ...t, ...updatedFields };
        }
        return t;
      });
      setDbState(prev => prev ? { ...prev, tasks: updatedTasks } : null);

      const response = await fetch(`/api/tasks/${taskId}/update`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...updatedFields,
          clientTime: new Date().toISOString(),
          timezoneOffset: new Date().getTimezoneOffset()
        })
      });
      if (!response.ok) {
        throw new Error("Failed to update task.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      fetchState(); // Revert on failure
      setApiError(err.message || "Failed to update task properties.");
    }
  };

  const handleProcessVoice = async (textString: string) => {
    setProcessingVoice(true);
    try {
      const response = await fetch("/api/process-voice", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          text: textString,
          clientTime: new Date().toISOString(),
          timezoneOffset: new Date().getTimezoneOffset()
        })
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Failed to process voice query via Gemini.");
      }
      const data = await response.json();
      setDbState(data.state);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Error running Gemini on speech input.");
    } finally {
      setProcessingVoice(false);
    }
  };

  const handleApproveRecovery = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/recovery/approve", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          clientTime: new Date().toISOString(),
          timezoneOffset: new Date().getTimezoneOffset()
        })
      });
      if (!response.ok) {
        throw new Error("Failed to execute recovery re-plan.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Failed to execute recovery adjustments.");
    } finally {
      setLoading(false);
    }
  };

  const handleTriggerRecoveryDemo = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/recovery/trigger-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" }
      });
      if (!response.ok) {
        throw new Error("Failed to trigger demo recovery.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Failed to trigger recovery simulation.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/state/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          clientTime: new Date().toISOString(),
          timezoneOffset: new Date().getTimezoneOffset()
        })
      });
      if (!response.ok) {
        throw new Error("Failed to reset sandbox.");
      }
      const data = await response.json();
      setDbState(data.state);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError("Failed to reset sandbox state.");
    } finally {
      setLoading(false);
    }
  };

  const handleFeedbackSubmit = async (
    interactionTitle: string,
    accuracyRating: number,
    scheduleRating: number,
    explanationRating: number,
    comments: string
  ) => {
    try {
      const response = await fetch("/api/feedback", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          interactionTitle,
          accuracyRating,
          scheduleRating,
          explanationRating,
          comments
        })
      });
      if (!response.ok) {
        throw new Error("Failed to submit feedback.");
      }
      const data = await response.json();
      setDbState(data);
      setApiError(null);
    } catch (err: any) {
      console.error(err);
      setApiError(err.message || "Failed to submit feedback to Firestore.");
    }
  };

  return (
    <div className="min-h-screen bg-[#F1F3F4]/50 flex flex-col items-center justify-center font-sans select-none antialiased text-[#1C1B1F] p-4 md:p-8">
      {/* Failsafe warning alert */}
      {apiError && (
        <div className="w-full max-w-[360px] mb-4 bg-red-100 border border-red-200 p-3 rounded-xl text-center shadow-sm">
          <span className="text-xs text-red-600 font-semibold">{apiError}</span>
        </div>
      )}

      {dbState ? (
        <PhoneEmulator
          dbState={dbState}
          loading={loading}
          onToggleTask={handleToggleTask}
          onToggleMilestone={handleToggleMilestone}
          onSimulateDayEnd={handleSimulateDayEnd}
          onUpdateTask={handleUpdateTask}
          onProcessVoice={handleProcessVoice}
          onApproveRecovery={handleApproveRecovery}
          onTriggerRecoveryDemo={handleTriggerRecoveryDemo}
          onReset={handleReset}
          onSubmitFeedback={handleFeedbackSubmit}
          processingVoice={processingVoice}
        />
      ) : (
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-full border-2 border-[#1A73E8] border-t-transparent animate-spin" />
          <span className="text-xs text-[#5F6368] font-mono">Synchronizing system telemetry...</span>
        </div>
      )}
    </div>
  );
}
