import { useState, useEffect, useRef } from "react";
import { 
  Mic, CheckCircle, Clock, AlertTriangle, Play, HelpCircle, Calendar, 
  RefreshCw, BarChart2, MessageSquare, ShieldAlert, Sparkles, User, 
  Info, Wifi, Battery, Star, Check, ArrowRight, ShieldCheck, Send,
  ListTodo, Pencil, Flame, Users, Share2, MessageCircle, MoreVertical,
  Settings, LogOut, Volume2, VolumeX, Timer, Bell, BellOff, Lock, Unlock, Shield, History, X
} from "lucide-react";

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

interface PhoneEmulatorProps {
  dbState: AppState;
  loading: boolean;
  onToggleTask: (id: string) => void;
  onToggleMilestone: (id: string, milestone: string) => void;
  onSimulateDayEnd: () => void;
  onUpdateTask: (id: string, updatedFields: any) => Promise<void>;
  onProcessVoice: (text: string) => Promise<void>;
  onApproveRecovery: () => void;
  onTriggerRecoveryDemo: () => void;
  onReset: () => void;
  onSubmitFeedback: (
    interactionTitle: string,
    accuracyRating: number,
    scheduleRating: number,
    explanationRating: number,
    comments: string
  ) => Promise<void>;
  processingVoice: boolean;
}

export default function PhoneEmulator({
  dbState,
  loading,
  onToggleTask,
  onToggleMilestone,
  onSimulateDayEnd,
  onUpdateTask,
  onProcessVoice,
  onApproveRecovery,
  onTriggerRecoveryDemo,
  onReset,
  onSubmitFeedback,
  processingVoice
}: PhoneEmulatorProps) {
  const [activeScreen, setActiveScreen] = useState<"dashboard" | "focus" | "streak" | "reflections">("dashboard");
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [bottomSheetContent, setBottomSheetContent] = useState<{ title: string; why: string } | null>(null);
  
  // Login & Authentication states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem("momentum_logged_in") === "true";
  });
  const [authEmail, setAuthEmail] = useState<string>(() => {
    return localStorage.getItem("momentum_user_email") || "";
  });
  const [loginEmailInput, setLoginEmailInput] = useState("");
  const [loginError, setLoginError] = useState("");

  // 3-Dots Dropdown and settings state
  const [showMenu, setShowMenu] = useState(false);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem("momentum_dark_mode") === "true";
  });
  const [gcalChecking, setGcalChecking] = useState(false);
  const [gcalLastChecked, setGcalLastChecked] = useState<string>("Never Checked");

  const handleCheckGCal = () => {
    setGcalChecking(true);
    setTimeout(() => {
      setGcalChecking(false);
      setGcalLastChecked(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
    }, 1200);
  };

  // Focus screen and timer states
  const [activeFocusTask, setActiveFocusTask] = useState<Task | null>(null);
  const [focusTimeRemaining, setFocusTimeRemaining] = useState<number>(0); // in seconds
  const [isFocusTimerRunning, setIsFocusTimerRunning] = useState(false);
  const [showAlarmModal, setShowAlarmModal] = useState(false);
  const [emergencyContacts, setEmergencyContacts] = useState<string[]>(["Mom 👩‍👦", "Dad 👨‍👦", "Anjali 💼"]);
  const [newEmergencyName, setNewEmergencyName] = useState("");
  const [appNotificationsOn, setAppNotificationsOn] = useState(false);
  const [tempCompletedTasks, setTempCompletedTasks] = useState<Record<string, boolean>>({});
  const [tempCompletedMilestones, setTempCompletedMilestones] = useState<Record<string, string[]>>({});

  // Social Streak connections
  const [whatsappConnected, setWhatsappConnected] = useState<boolean>(() => {
    return localStorage.getItem("momentum_whatsapp_connected") === "true";
  });
  const [newFriendName, setNewFriendName] = useState("");
  const [newFriendAvatar, setNewFriendAvatar] = useState("👤");
  const [friendsList, setFriendsList] = useState([
    { id: "f-1", name: "Anjali Sharma", streak: 8, avatar: "👤", platform: "whatsapp", lastActive: "10 mins ago", status: "Killed today's goals! 🚀" },
    { id: "f-2", name: "Kabir Mehta", streak: 5, avatar: "👤", platform: "whatsapp", lastActive: "1 hour ago", status: "2 milestones left 📝" },
    { id: "f-3", name: "Sanya Roy", streak: 12, avatar: "👤", platform: "whatsapp", lastActive: "Active now", status: "All milestones completed" },
    { id: "f-4", name: "Aarav Gupta", streak: 0, avatar: "👤", platform: "whatsapp", lastActive: "Yesterday", status: "Streak broken 💔" }
  ]);
  const [nudgeMessage, setNudgeMessage] = useState<string | null>(null);
  
  const [congratsTask, setCongratsTask] = useState<string | null>(null);
  const prevCompletedRef = useRef<Record<string, boolean>>({});
  const initialSetupDone = useRef(false);

  useEffect(() => {
    if (!dbState?.tasks) return;
    
    if (!initialSetupDone.current) {
      dbState.tasks.forEach(t => {
        prevCompletedRef.current[t.id] = t.completed;
      });
      initialSetupDone.current = true;
      return;
    }

    const currentCompleted: Record<string, boolean> = {};
    let newlyCompletedTitle: string | null = null;

    dbState.tasks.forEach(t => {
      currentCompleted[t.id] = t.completed;
      if (prevCompletedRef.current[t.id] === false && t.completed === true) {
        newlyCompletedTitle = t.title;
      }
    });

    prevCompletedRef.current = currentCompleted;

    if (newlyCompletedTitle) {
      setCongratsTask(newlyCompletedTitle);
    }
  }, [dbState?.tasks]);

  // Dynamic system clock
  const [currentTime, setCurrentTime] = useState(new Date());
  const [manualTextInput, setManualTextInput] = useState("");
  const [taskFilter, setTaskFilter] = useState<"all" | "pending" | "completed">("all");

  // Task Editing states
  const [showEditSheet, setShowEditSheet] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDeadline, setEditDeadline] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editPriority, setEditPriority] = useState<"Critical" | "High" | "Medium" | "Low">("Medium");
  const [editEffort, setEditEffort] = useState(30);
  const [editEnergy, setEditEnergy] = useState<"High" | "Medium" | "Low">("Medium");
  const [editMilestones, setEditMilestones] = useState("");
  const [editWhy, setEditWhy] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  const triggerEditTaskSheet = (task: Task) => {
    setEditingTask(task);
    setEditTitle(task.title);
    setEditDeadline(task.deadline);
    setEditCategory(task.category);
    setEditPriority(task.priority);
    setEditEffort(task.estimatedEffort);
    setEditEnergy((task.energyRequirement as any) || "Medium");
    setEditMilestones(task.milestones ? task.milestones.join("\n") : "");
    setEditWhy(task.why || "");
    setShowEditSheet(true);
  };

  const handleSaveEdit = async () => {
    if (!editingTask) return;
    setSavingEdit(true);
    try {
      await onUpdateTask(editingTask.id, {
        title: editTitle,
        deadline: editDeadline,
        priority: editPriority,
        estimatedEffort: Number(editEffort),
        category: editCategory,
        milestones: editMilestones,
        energyRequirement: editEnergy,
        why: editWhy
      });
      setShowEditSheet(false);
      setEditingTask(null);
    } catch (err) {
      console.error(err);
    } finally {
      setSavingEdit(false);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Web Audio API alarm sound synthesizer
  const playAlarmSound = () => {
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      // Double beep pattern
      const playBeep = (timeOffset: number) => {
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(880, audioCtx.currentTime + timeOffset); // A5 note
        gain.gain.setValueAtTime(0.2, audioCtx.currentTime + timeOffset);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + timeOffset + 0.4);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(audioCtx.currentTime + timeOffset);
        osc.stop(audioCtx.currentTime + timeOffset + 0.5);
      };
      playBeep(0);
      playBeep(0.6);
      playBeep(1.2);
    } catch (err) {
      console.warn("AudioContext unsupported/blocked by iframe context:", err);
    }
  };

  // Focus period timer countdown
  useEffect(() => {
    if (!isFocusTimerRunning) return;
    const interval = setInterval(() => {
      setFocusTimeRemaining(prev => {
        if (prev <= 1) {
          setIsFocusTimerRunning(false);
          setShowAlarmModal(true);
          playAlarmSound();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isFocusTimerRunning]);
  
  // Onboarding flow states
  const [isOnboarded, setIsOnboarded] = useState(() => {
    return localStorage.getItem("momentum_onboarded") === "true";
  });
  const [onboardingStep, setOnboardingStep] = useState(0);

  // Simulated setup connections
  const [calendarConnected, setCalendarConnected] = useState(false);
  const [firebaseAuthed, setFirebaseAuthed] = useState(false);
  const [authPassword, setAuthPassword] = useState("");

  // Feedback states
  const [accuracyRating, setAccuracyRating] = useState(5);
  const [scheduleRating, setScheduleRating] = useState(5);
  const [explanationRating, setExplanationRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState("");
  const [submittingFeedback, setSubmittingFeedback] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState(false);

  // Browser Speech Recognition state
  const [isListening, setIsListening] = useState(false);
  const [speechTranscript, setSpeechTranscript] = useState("");
  const [speechSupported, setSpeechSupported] = useState(true);
  const [recognitionInstance, setRecognitionInstance] = useState<any>(null);
  const isRunningRef = useRef(false);

  // Speech Editing / Review states
  const [showSpeechReview, setShowSpeechReview] = useState(false);
  const [reviewedText, setReviewedText] = useState("");

  // Preset scenarios
  const presets = [
    {
      label: "Electricity & Finance Assignment",
      text: "I have a finance assignment tomorrow, an interview this weekend and I need to pay my electricity bill tonight."
    },
    {
      label: "Critical Schedule Collision",
      text: "I'm busy tomorrow but I have to pay my electricity bill tomorrow and submit my finance assignment on Friday."
    },
    {
      label: "Priority Conflict: English & Finance",
      text: "I need to complete my english assignment. Both the english and finance prep tasks have the same Friday deadline."
    },
    {
      label: "General Intention",
      text: "I need to prepare for my math quiz by studying this afternoon for 2 hours."
    }
  ];

  // Initialize speech recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setSpeechSupported(false);
      return;
    }

    const rec = new SpeechRecognition();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onstart = () => {
      isRunningRef.current = true;
      setIsListening(true);
      setSpeechTranscript("Listening to spoken words...");
    };

    rec.onresult = (event: any) => {
      let fullText = "";
      for (let i = 0; i < event.results.length; i++) {
        fullText += event.results[i][0].transcript + " ";
      }
      fullText = fullText.trim();
      if (fullText) {
        setSpeechTranscript(fullText);
        setReviewedText(fullText);
      }
    };

    rec.onerror = (err: any) => {
      console.error("Speech Recognition Error:", err);
      isRunningRef.current = false;
      setIsListening(false);
      if (err.error === "not-allowed") {
        setSpeechTranscript("Microphone access denied. Try presets instead!");
      } else {
        setSpeechTranscript("Speech error occurred. Try preset chips.");
      }
    };

    rec.onend = () => {
      isRunningRef.current = false;
      setIsListening(false);
      setSpeechTranscript((finalText) => {
        const trimmed = finalText.trim();
        const isValid = trimmed && 
                        trimmed !== "Initializing microphone..." && 
                        trimmed !== "Listening to spoken words..." &&
                        trimmed !== "Microphone access denied. Try presets instead!" &&
                        trimmed !== "Speech error occurred. Try preset chips.";
        if (isValid) {
          setReviewedText(trimmed);
          setShowSpeechReview(true);
        }
        return finalText;
      });
    };

    setRecognitionInstance(rec);
  }, []);

  const toggleListening = () => {
    if (!speechSupported) {
      setSpeechTranscript("Speech recognition is not fully supported in this browser. Please click the preset scenarios below to experience the voice pipeline!");
      return;
    }
    
    if (isListening || isRunningRef.current) {
      try {
        recognitionInstance?.stop();
      } catch (e) {
        console.error("Stop error:", e);
      }
      isRunningRef.current = false;
      setIsListening(false);
    } else {
      setIsListening(true);
      setSpeechTranscript("Initializing microphone...");
      try {
        recognitionInstance?.start();
        isRunningRef.current = true;
      } catch (e: any) {
        console.error("Start error:", e);
        // If it failed because it was already running, align local state and handle it gracefully
        if (e.message && e.message.includes("already started")) {
          isRunningRef.current = true;
          setIsListening(true);
        } else {
          isRunningRef.current = false;
          setIsListening(false);
        }
      }
    }
  };

  const handleResetSimulator = () => {
    localStorage.removeItem("momentum_onboarded");
    setIsOnboarded(false);
    setOnboardingStep(0);
    setCalendarConnected(false);
    setFirebaseAuthed(false);
    setAuthEmail("");
    setAuthPassword("");
    onReset();
  };

  const submitFeedbackAction = async () => {
    if (!bottomSheetContent) return;
    setSubmittingFeedback(true);
    try {
      await onSubmitFeedback(
        bottomSheetContent.title,
        accuracyRating,
        scheduleRating,
        explanationRating,
        feedbackComments
      );
      setFeedbackSuccess(true);
      setTimeout(() => {
        setShowBottomSheet(false);
        setFeedbackSuccess(false);
      }, 1500);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingFeedback(false);
    }
  };

  const activeTasks = dbState.tasks.filter(t => !t.completed);
  const completedTasks = dbState.tasks.filter(t => t.completed);
  
  // Find top priority task for Next Best Action
  const sortedUncompleted = [...activeTasks].sort((a, b) => b.priorityScore - a.priorityScore);
  const nextBestActionTask = sortedUncompleted[0] || null;

  const triggerExplainBottomSheet = (taskTitle: string, whyExplanation: string) => {
    setBottomSheetContent({ title: taskTitle, why: whyExplanation });
    setAccuracyRating(5);
    setScheduleRating(5);
    setExplanationRating(5);
    setFeedbackComments("");
    setFeedbackSuccess(false);
    setShowBottomSheet(true);
  };

  // Styling theme helpers for dynamic Dark Mode inside the emulator
  const containerBg = darkMode ? "bg-[#121212] text-[#E0E0E0]" : "bg-[#F8F9FA] text-[#1C1B1F]";
  const cardBg = darkMode ? "bg-[#1E1E1E] border-slate-800/80 text-[#E0E0E0]" : "bg-white border-[#E0E0E0] text-[#1C1B1F]";
  const headerBg = darkMode ? "bg-[#1E1E1E] border-slate-800/80 text-white" : "bg-white border-[#E0E0E0] text-[#1C1B1F]";
  const titleText = darkMode ? "text-[#4285F4]" : "text-[#1A73E8]";
  const normalText = darkMode ? "text-slate-200" : "text-[#1C1B1F]";
  const mutedText = darkMode ? "text-slate-400" : "text-[#5F6368]";
  const borderCol = darkMode ? "border-slate-800" : "border-[#E0E0E0]";
  const dividerCol = darkMode ? "border-slate-800/60" : "border-[#F1F3F4]";
  const inputBg = darkMode ? "bg-[#2D2D2D] border-slate-700 text-white" : "bg-[#F8F9FA] border-[#E0E0E0] text-[#1C1B1F]";
  const inputPlaceholder = darkMode ? "placeholder-slate-500" : "placeholder-gray-400";
  const btnMuted = darkMode ? "bg-[#2D2D2D] hover:bg-[#3D3D3D] text-slate-300 border-slate-700" : "bg-white hover:bg-[#F1F3F4] text-[#5F6368] border-[#E0E0E0]";
  const secondaryBtn = darkMode ? "bg-[#1C3D5A] hover:bg-[#204a6e] text-[#ADCEFF]" : "bg-[#E8F0FE] hover:bg-[#D2E3FC] text-[#1A73E8]";

  return (
    <div className="flex flex-col items-center justify-center p-2 lg:p-4 shrink-0 select-none">
      {/* Phone Case Frame */}
      <div className="relative w-[340px] h-[680px] bg-slate-950 rounded-[48px] shadow-2xl border-[10px] border-slate-800 flex flex-col overflow-hidden ring-4 ring-slate-900/40">
        
        {/* Notch Camera hole */}
        <div className="absolute top-2 left-1/2 -translate-x-1/2 w-28 h-5 bg-slate-950 rounded-full z-50 flex items-center justify-between px-3">
          <div className="w-2.5 h-2.5 rounded-full bg-slate-900 border border-slate-800" />
          <div className="w-10 h-1.5 bg-slate-900 rounded-full" />
        </div>

        {/* Status bar */}
        <div className={`h-7 flex justify-between items-center px-6 text-[11px] font-medium z-40 shrink-0 border-b ${
          darkMode ? "bg-slate-900 text-slate-400 border-slate-800" : "bg-white text-[#5F6368] border-[#F1F3F4]"
        }`}>
          <span className={`font-semibold ${darkMode ? "text-slate-100" : "text-[#1C1B1F]"}`}>
            {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
          </span>
          <div className="flex items-center gap-1.5 text-[#5F6368]">
            <Wifi className="w-3.5 h-3.5" />
            <span className="text-[10px]">5G</span>
            <Battery className="w-4 h-4" />
          </div>
        </div>

        {/* Internal Screen Area */}
        <div className={`flex-1 flex flex-col overflow-hidden relative ${containerBg}`}>
          
          {/* Onboarding Screen Flow */}
          {!isOnboarded ? (
            <div className="flex-1 bg-white flex flex-col justify-between p-6 overflow-y-auto scrollbar-none">
              {/* Step Header Indicator */}
              <div className="flex justify-between items-center text-xs text-[#5F6368] font-bold uppercase tracking-widest border-b border-[#F1F3F4] pb-3 shrink-0">
                <span className="text-[#1A73E8] flex items-center gap-1"><Sparkles className="w-3.5 h-3.5 text-[#1A73E8]" /> Welcome Guide</span>
                <span>Step {onboardingStep + 1} of 4</span>
              </div>

              {/* Slide Content */}
              <div className="flex-1 flex flex-col justify-center py-6 space-y-4 my-auto">
                {onboardingStep === 0 && (
                  <div className="space-y-4 animate-fadeIn text-center">
                    <div className="w-16 h-16 rounded-3xl bg-[#E8F0FE] flex items-center justify-center mx-auto shadow-sm">
                      <Sparkles className="w-8 h-8 text-[#1A73E8]" />
                    </div>
                    <div>
                      <h2 className="text-xl font-black text-[#1C1B1F] tracking-tight">Momentum AI</h2>
                      <p className="text-xs font-bold text-[#1A73E8] mt-1 uppercase tracking-widest">From Intention to Execution</p>
                      <p className="text-xs text-[#5F6368] mt-4 leading-relaxed">
                        Welcome to your autonomous productivity companion. Momentum AI bridges the gap between vague spoken intentions and locked calendar focus blocks.
                      </p>
                    </div>
                    <div className="bg-[#E8F0FE]/40 p-4 rounded-2xl border border-[#1A73E8]/10 text-center space-y-1">
                      <span className="text-[9px] font-bold uppercase text-[#1A73E8] tracking-widest block">Value Proposition</span>
                      <span className="text-xs font-semibold text-[#1C1B1F]">Speak naturally. We plan and protect your bandwidth.</span>
                    </div>
                  </div>
                )}

                {onboardingStep === 1 && (
                  <div className="space-y-4 animate-fadeIn text-center">
                    <div className="w-16 h-16 rounded-3xl bg-[#FCE8E6] flex items-center justify-center mx-auto shadow-sm">
                      <Mic className="w-8 h-8 text-[#EA4335]" />
                    </div>
                    <div>
                      <h3 className="text-base font-black text-[#1C1B1F] tracking-tight">Voice Input Engine</h3>
                      <p className="text-xs text-[#5F6368] mt-2 leading-relaxed">
                        No tedious forms or calendars. Click the microphone and express yourself naturally:
                      </p>
                      <div className="mt-4 bg-[#F8F9FA] p-3.5 rounded-2xl border border-[#E0E0E0] text-left text-xs italic text-[#5F6368] shadow-inner">
                        "I have a finance assignment due Friday and I need to pay my electricity bill tonight."
                      </div>
                      <p className="text-[10px] text-[#34A853] font-bold mt-4 flex items-center justify-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#34A853] animate-ping" /> Real-time Gemini NLP extraction
                      </p>
                    </div>
                  </div>
                )}

                {onboardingStep === 2 && (
                  <div className="space-y-4 animate-fadeIn text-center">
                    <div className="relative w-24 h-24 mx-auto flex items-center justify-center bg-[#E8F0FE] rounded-full border-4 border-white shadow-md">
                      <span className="text-3xl font-black text-[#1A73E8]">81</span>
                      <span className="absolute -bottom-1 bg-[#34A853] text-white text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider shadow-sm">Score</span>
                    </div>
                    <div>
                      <h3 className="text-base font-black text-[#1C1B1F] tracking-tight">The Momentum Score</h3>
                      <p className="text-xs text-[#5F6368] mt-2 leading-relaxed">
                        Your execution health is tracked dynamically. It rises with task completions and decreases when high-priority tasks lack focused calendar windows.
                      </p>
                      <div className="grid grid-cols-3 gap-2 mt-5 text-[10px]">
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <span className="font-bold text-[#1A73E8] block text-xs">40%</span>
                          <span className="text-slate-500">Completions</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <span className="font-bold text-[#EA4335] block text-xs">-15</span>
                          <span className="text-slate-500">Overdue Risk</span>
                        </div>
                        <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                          <span className="font-bold text-[#FBBC04] block text-xs">-5</span>
                          <span className="text-slate-500">Calendar Gaps</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {onboardingStep === 3 && (
                  <div className="space-y-3 animate-fadeIn">
                    <h3 className="text-sm font-black text-[#1C1B1F] text-center tracking-tight">Connect Core Bridges</h3>
                    <p className="text-[11px] text-[#5F6368] text-center leading-normal mb-2">
                      Enable integration parameters to synchronize your schedule and authorize secure user profiles.
                    </p>

                    {/* Google Calendar Toggle */}
                    <div className="p-3 bg-[#F8F9FA] rounded-2xl border border-[#E0E0E0] space-y-1.5 shadow-sm">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-[#1C1B1F] flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-[#1A73E8]" /> Google Calendar API
                        </span>
                        <button
                          type="button"
                          onClick={() => setCalendarConnected(!calendarConnected)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${calendarConnected ? "bg-[#34A853]" : "bg-gray-300"}`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${calendarConnected ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>
                      <p className="text-[9px] text-[#5F6368] leading-normal">
                        Automatically reserves un-interruptible focus slots directly onto your active calendar timeline.
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Onboarding Navigation Footer */}
              <div className="flex justify-between items-center border-t border-[#F1F3F4] pt-4 shrink-0">
                {onboardingStep > 0 ? (
                  <button
                    onClick={() => setOnboardingStep(prev => prev - 1)}
                    className="text-xs font-bold text-[#5F6368] hover:text-[#1C1B1F] px-3 py-2 transition-all"
                  >
                    Back
                  </button>
                ) : (
                  <div className="w-10" />
                )}

                {/* Dots indicator */}
                <div className="flex gap-1.5">
                  {[0, 1, 2, 3].map((idx) => (
                    <span
                      key={idx}
                      className={`w-1.5 h-1.5 rounded-full transition-all ${onboardingStep === idx ? "bg-[#1A73E8] w-3.5" : "bg-gray-300"}`}
                    />
                  ))}
                </div>

                {onboardingStep < 3 ? (
                  <button
                    onClick={() => setOnboardingStep(prev => prev + 1)}
                    className="bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
                  >
                    Next
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      localStorage.setItem("momentum_onboarded", "true");
                      setIsOnboarded(true);
                    }}
                    className="bg-[#34A853] hover:bg-[#2E974A] text-white font-bold text-xs px-4 py-2 rounded-xl transition-all shadow-sm"
                  >
                    Get Started
                  </button>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* App bar header with 3-Dots Dropdown */}
              <div className={`${headerBg} px-5 py-3 border-b ${borderCol} flex items-center justify-between shrink-0 shadow-sm relative z-50`}>
                <div className="flex items-center gap-1.5">
                  <div className={`w-2.5 h-2.5 rounded ${darkMode ? "bg-[#4285F4]" : "bg-[#1A73E8]"}`} />
                  <span className={`font-black text-xs tracking-wider ${titleText}`}>
                    MOMENTUM AI
                  </span>
                </div>
                <div className="relative">
                  <button 
                    onClick={() => setShowMenu(prev => !prev)}
                    className={`p-1.5 rounded-full transition-colors focus:outline-none cursor-pointer ${
                      darkMode ? "hover:bg-slate-800 text-slate-300" : "hover:bg-gray-100 text-gray-600"
                    }`}
                  >
                    <MoreVertical className="w-4 h-4" />
                  </button>

                  {/* Dropdown Menu */}
                  {showMenu && (
                    <div className={`absolute right-0 mt-2 w-44 rounded-2xl shadow-xl py-2 z-50 text-xs border ${
                      darkMode ? "bg-slate-900 border-slate-800 text-slate-100 shadow-slate-950/80" : "bg-white border-[#E0E0E0] text-[#1C1B1F] shadow-slate-200/50"
                    }`}>
                      <button
                        onClick={() => {
                          setShowInfoModal(true);
                          setShowMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 flex items-center gap-2 font-bold cursor-pointer ${
                          darkMode ? "hover:bg-slate-800" : "hover:bg-[#F1F3F4]"
                        }`}
                      >
                        <HelpCircle className="w-4 h-4 text-[#1A73E8]" />
                        Intro Guide
                      </button>
                      <button
                        onClick={() => {
                          setShowAccountModal(true);
                          setShowMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 flex items-center gap-2 font-bold cursor-pointer ${
                          darkMode ? "hover:bg-slate-800" : "hover:bg-[#F1F3F4]"
                        }`}
                      >
                        <User className="w-4 h-4 text-[#34A853]" />
                        Account
                      </button>
                      <button
                        onClick={() => {
                          setShowSettingsModal(true);
                          setShowMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 flex items-center gap-2 font-bold cursor-pointer ${
                          darkMode ? "hover:bg-slate-800" : "hover:bg-[#F1F3F4]"
                        }`}
                      >
                        <Settings className="w-4 h-4 text-[#FBBC04]" />
                        Settings
                      </button>
                      <button
                        onClick={() => {
                          setShowHistoryModal(true);
                          setShowMenu(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 flex items-center gap-2 font-bold cursor-pointer border-t ${
                          darkMode ? "hover:bg-slate-800 border-slate-800" : "hover:bg-[#F1F3F4] border-gray-100"
                        }`}
                      >
                        <History className="w-4 h-4 text-[#EA4335]" />
                        History
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Toast Alerts for Nudge/Connect Feedback */}
              {nudgeMessage && (
                <div className="bg-[#E8F0FE] border-b border-[#D2E3FC] px-4 py-2.5 flex items-center gap-2 text-[10px] text-[#1A73E8] font-bold animate-bounceOnce shrink-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#1A73E8] animate-ping" />
                  <span>{nudgeMessage}</span>
                </div>
              )}

              {/* Screen Body */}
              <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4 pb-20 scrollbar-none">
                
                {/* Tab Navigation screen content */}
                {activeScreen === "dashboard" && (
                  <>
                    {/* Manual Intention Entry Form */}
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (manualTextInput.trim() && !processingVoice) {
                          onProcessVoice(manualTextInput.trim());
                          setManualTextInput("");
                        }
                      }}
                      className="bg-white p-2.5 rounded-[20px] border border-[#E0E0E0] shadow-sm flex gap-2 max-w-[280px] mx-auto w-full"
                    >
                      <input
                        type="text"
                        placeholder="Type intention (e.g., pay bill tonight)..."
                        value={manualTextInput}
                        onChange={(e) => setManualTextInput(e.target.value)}
                        className="flex-1 text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-2.5 py-1.5 text-[#1C1B1F] placeholder-gray-400 focus:outline-none focus:border-[#1A73E8]"
                        disabled={processingVoice || isListening}
                      />
                      <button
                        type="submit"
                        disabled={!manualTextInput.trim() || processingVoice || isListening}
                        className="bg-[#1A73E8] hover:bg-[#1665C1] disabled:bg-gray-200 text-white p-1.5 rounded-xl transition-colors shrink-0 flex items-center justify-center disabled:text-gray-400 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <Send className="w-3.5 h-3.5" />
                      </button>
                    </form>

                    {/* Score Gauge Widget */}
                    <div className="bg-white p-3.5 rounded-[20px] border border-[#E0E0E0] shadow-sm flex flex-col items-center max-w-[280px] mx-auto w-full">
                      <div className="relative w-20 h-20 flex items-center justify-center">
                        {/* Circular ring path */}
                        <svg className="absolute inset-0 w-full h-full -rotate-90">
                          <circle cx="40" cy="40" r="34" stroke="#F1F3F4" strokeWidth="6" fill="none" />
                          <circle
                            cx="40"
                            cy="40"
                            r="34"
                            stroke={dbState.momentumScore >= 80 ? "#34A853" : dbState.momentumScore >= 60 ? "#1A73E8" : "#FBBC04"}
                            strokeWidth="6"
                            fill="none"
                            strokeDasharray="213.6"
                            strokeDashoffset={213.6 - (213.6 * dbState.momentumScore) / 100}
                            strokeLinecap="round"
                            className="transition-all duration-1000 ease-out"
                          />
                        </svg>
                        <div className="flex flex-col items-center z-10">
                          <span className="text-2xl font-black tracking-tighter text-[#1C1B1F] leading-none">{dbState.momentumScore}</span>
                          <span className="text-[7.5px] text-[#5F6368] uppercase font-bold tracking-wider mt-0.5">Momentum</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 w-full border-t border-[#E0E0E0] mt-3.5 pt-2.5 text-center gap-0.5">
                        <div className="flex flex-col">
                          <span className="text-[8.5px] text-[#5F6368] leading-none">Success Prob</span>
                          <span className="text-xs font-bold text-[#34A853] mt-1">{dbState.completionProbability}%</span>
                        </div>
                        <div className="flex flex-col border-x border-[#E0E0E0]">
                          <span className="text-[8.5px] text-[#5F6368] leading-none">Deadline Risk</span>
                          <span className={`text-xs font-bold mt-1 ${
                            dbState.deadlineRiskOverall === "High" ? "text-[#EA4335]" : dbState.deadlineRiskOverall === "Medium" ? "text-[#1A73E8]" : "text-[#34A853]"
                          }`}>{dbState.deadlineRiskOverall}</span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[8.5px] text-[#5F6368] leading-none">Pending goals</span>
                          <span className="text-xs font-bold text-[#1C1B1F] mt-1">{activeTasks.length}</span>
                        </div>
                      </div>
                    </div>

                    {/* Intentions & Tasks List */}
                    <div className="space-y-3 pt-2">
                      <div className="flex justify-between items-center">
                        <h3 className="text-xs font-bold text-[#5F6368] uppercase tracking-wider flex items-center gap-1.5">
                          <ListTodo className="w-4 h-4 text-[#1A73E8]" /> My Tasks & Intentions
                        </h3>
                        <span className="text-[10px] text-[#9AA0A6]">{dbState.tasks.filter(t => !t.completed).length} Active</span>
                      </div>

                      <div className="space-y-2">
                        {dbState.tasks
                          .filter(t => !t.completed)
                          .map(task => (
                            <div
                              key={task.id}
                              className="bg-white border border-[#E0E0E0] hover:border-[#1A73E8] hover:shadow-sm p-3 rounded-[20px] flex flex-col transition-all"
                            >
                              <div className="flex items-center justify-between w-full">
                                <div className="flex items-center gap-2.5 flex-1 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={tempCompletedTasks[task.id] !== undefined ? tempCompletedTasks[task.id] : task.completed}
                                    onChange={() => {
                                      const currentlyChecked = tempCompletedTasks[task.id] !== undefined ? tempCompletedTasks[task.id] : task.completed;
                                      if (!currentlyChecked) {
                                        // 1. Instantly tick the main task and all of its subtasks/milestones in local temp state
                                        setTempCompletedTasks(prev => ({
                                          ...prev,
                                          [task.id]: true
                                        }));
                                        setTempCompletedMilestones(prev => ({
                                          ...prev,
                                          [task.id]: [...(task.milestones || [])]
                                        }));

                                        // 2. Open the congratulations popup
                                        setCongratsTask(task.title);

                                        // 3. Delay the backend sync so the user can visually see everything get ticked
                                        setTimeout(() => {
                                          onToggleTask(task.id);
                                          // Clean up temp states after the transition
                                          setTempCompletedTasks(prev => {
                                            const next = { ...prev };
                                            delete next[task.id];
                                            return next;
                                          });
                                          setTempCompletedMilestones(prev => {
                                            const next = { ...prev };
                                            delete next[task.id];
                                            return next;
                                          });
                                        }, 1200);
                                      } else {
                                        onToggleTask(task.id);
                                      }
                                    }}
                                    className="w-4.5 h-4.5 rounded text-[#1A73E8] bg-white border-[#C4C7C5] focus:ring-[#1A73E8]/20 focus:ring-2 cursor-pointer shrink-0"
                                  />
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-xs font-bold text-[#1C1B1F] truncate">
                                      {task.title}
                                    </span>
                                    <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                                      <span className="text-[8px] bg-[#E8F0FE] text-[#1A73E8] font-bold px-1.5 py-0.5 rounded-full uppercase">
                                        {task.category}
                                      </span>
                                      <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full uppercase ${
                                        task.priority === "Critical" ? "bg-[#FCE8E6] text-[#EA4335]" :
                                        task.priority === "High" ? "bg-[#FFF4E5] text-[#E65100]" : "bg-gray-100 text-gray-600"
                                      }`}>
                                        {task.priority}
                                      </span>
                                      <span className="text-[9px] text-[#5F6368]">
                                        Due: {task.deadline}
                                      </span>
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-1.5 shrink-0 ml-2">
                                  <button
                                    type="button"
                                    onClick={() => triggerEditTaskSheet(task)}
                                    className="p-1 hover:bg-gray-100 rounded-full text-gray-500 hover:text-[#1A73E8] transition-colors cursor-pointer"
                                    title="Edit Task Parameters"
                                  >
                                    <Pencil className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => triggerExplainBottomSheet(task.title, task.why)}
                                    className="text-[10px] text-[#1A73E8] hover:underline font-bold cursor-pointer flex items-center gap-0.5"
                                  >
                                    <Star className="w-3 h-3 fill-current shrink-0" />
                                    <span>Rate</span>
                                  </button>
                                </div>
                              </div>

                              {/* Milestone Nested List Directly on the Main Screen */}
                              {task.milestones && task.milestones.length > 0 && (
                                <div className="mt-2.5 pt-2 border-t border-dashed border-[#F1F3F4] pl-7 space-y-1.5">
                                  <span className="text-[8.5px] font-bold text-[#5F6368] uppercase tracking-wider block">
                                    Planning Milestones ({(tempCompletedMilestones[task.id] !== undefined ? tempCompletedMilestones[task.id] : (task.completedMilestones || [])).length}/{task.milestones.length})
                                  </span>
                                  <div className="space-y-1">
                                    {task.milestones.map((milestone, mIdx) => {
                                      const isMCompleted = tempCompletedMilestones[task.id] !== undefined 
                                        ? tempCompletedMilestones[task.id].includes(milestone)
                                        : (task.completedMilestones?.includes(milestone) || false);
                                      return (
                                        <label key={mIdx} className="flex items-center gap-2 cursor-pointer py-0.5 hover:bg-gray-50/50 rounded px-1 -ml-1">
                                          <input
                                            type="checkbox"
                                            checked={isMCompleted}
                                            onChange={() => {
                                              const currentCompleted = tempCompletedMilestones[task.id] !== undefined 
                                                ? tempCompletedMilestones[task.id] 
                                                : (task.completedMilestones || []);

                                              const isMCompleted = currentCompleted.includes(milestone);
                                              
                                              if (!isMCompleted) {
                                                const newCompleted = [...currentCompleted, milestone];
                                                if (newCompleted.length === task.milestones.length) {
                                                  // 1. Instantly tick the main task and all subtasks in the UI temp states
                                                  setTempCompletedTasks(prev => ({
                                                    ...prev,
                                                    [task.id]: true
                                                  }));
                                                  setTempCompletedMilestones(prev => ({
                                                    ...prev,
                                                    [task.id]: [...(task.milestones || [])]
                                                  }));

                                                  // 2. Open the congratulations popup
                                                  setCongratsTask(task.title);

                                                  // 3. Delay the backend sync so the transition looks smooth and satisfying
                                                  setTimeout(() => {
                                                    onToggleTask(task.id);
                                                    
                                                    // Clean up temp states after the transitions
                                                    setTempCompletedTasks(prev => {
                                                      const next = { ...prev };
                                                      delete next[task.id];
                                                      return next;
                                                    });
                                                    setTempCompletedMilestones(prev => {
                                                      const next = { ...prev };
                                                      delete next[task.id];
                                                      return next;
                                                    });
                                                  }, 1200);
                                                } else {
                                                  // Otherwise just toggle the milestone normally
                                                  onToggleMilestone(task.id, milestone);
                                                }
                                              } else {
                                                // Unticking a milestone
                                                onToggleMilestone(task.id, milestone);
                                              }
                                            }}
                                            className="w-3.5 h-3.5 rounded text-[#34A853] bg-white border-[#C4C7C5] focus:ring-[#34A853]/20 focus:ring-2 cursor-pointer shrink-0"
                                          />
                                          <span className={`text-[10px] text-[#3C4043] ${isMCompleted ? "line-through text-[#9AA0A6]" : ""}`}>
                                            {milestone}
                                          </span>
                                        </label>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}
                            </div>
                          ))}
                        
                        {dbState.tasks.filter(t => {
                          if (taskFilter === "pending") return !t.completed;
                          if (taskFilter === "completed") return t.completed;
                          return true;
                        }).length === 0 && (
                          <div className="bg-white p-4 rounded-2xl border border-dashed border-[#E0E0E0] text-center text-[10px] text-gray-500 italic">
                            No tasks in this view. Type an intention above!
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}

                {activeScreen === "focus" && (
                  <div className="space-y-4">
                    {/* Focus Header */}
                    <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#1A73E8]/10 to-transparent rounded-full -mr-4 -mt-4 pointer-events-none" />
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-2xl bg-[#E8F0FE] text-[#1A73E8] flex items-center justify-center shadow-inner">
                          <Timer className="w-5 h-5 text-[#1A73E8]" />
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-[#1A73E8] uppercase tracking-widest">Defend Your Time</span>
                          <h3 className="text-sm font-black text-[#1C1B1F] mt-0.5 leading-none">Focus & DND Guard</h3>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#5F6368] leading-relaxed mt-2.5">
                        Click on any scheduled focus block below to enter immersive focus mode. When focus is active, cognitive shields prevent distracting app notifications.
                      </p>
                    </div>

                    {/* Active Focus Session Widget */}
                    {activeFocusTask ? (
                      <div className="bg-slate-900 text-white p-5 rounded-[24px] border border-slate-800 shadow-md space-y-4 relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-3">
                          <span className="flex h-2 w-2 relative">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-[#ADCEFF] uppercase tracking-widest block">Active Immersive Session</span>
                          <h4 className="text-sm font-bold truncate text-white">{activeFocusTask.title}</h4>
                          <span className="text-[10px] bg-slate-800 text-slate-300 font-semibold px-2 py-0.5 rounded-full inline-block">
                            Category: {activeFocusTask.category}
                          </span>
                        </div>

                        {/* Immersive Countdown Clock */}
                        <div className="flex flex-col items-center py-2.5 bg-slate-950/60 rounded-3xl border border-slate-800">
                          <span className="text-3xl font-black font-mono tracking-wider text-white">
                            {(() => {
                              const h = Math.floor(focusTimeRemaining / 3600);
                              const m = Math.floor((focusTimeRemaining % 3600) / 60);
                              const s = focusTimeRemaining % 60;
                              return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
                            })()}
                          </span>
                          <span className="text-[8px] font-bold text-slate-500 uppercase tracking-widest mt-1">Time Remaining</span>
                        </div>

                        {/* Controls */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => setIsFocusTimerRunning(prev => !prev)}
                            className={`flex-1 font-bold text-[10.5px] py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm ${
                              isFocusTimerRunning ? "bg-amber-500 hover:bg-amber-600 text-slate-950" : "bg-[#1A73E8] hover:bg-[#1665C1] text-white"
                            }`}
                          >
                            {isFocusTimerRunning ? <BellOff className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                            {isFocusTimerRunning ? "Pause" : "Start"}
                          </button>

                          <button
                            onClick={() => {
                              // Fast forward 1 minute / 10x speed up
                              setFocusTimeRemaining(prev => Math.max(0, prev - 60));
                            }}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-3 py-2 rounded-xl text-[10px] font-bold transition-all"
                            title="Fast Forward 1 Minute"
                          >
                            ⏩ +1m
                          </button>

                          <button
                            onClick={async () => {
                              const estimatedSeconds = activeFocusTask.estimatedEffort * 60;
                              const actualElapsedMinutes = Math.max(1, Math.round((estimatedSeconds - focusTimeRemaining) / 60));
                              
                              // Trigger complete focus session endpoint on the backend
                              try {
                                await fetch("/api/focus/complete", {
                                  method: "POST",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({ taskId: activeFocusTask.id, actualDurationMinutes: actualElapsedMinutes })
                                });
                              } catch (err) {
                                console.error("Error submitting focus session feedback:", err);
                              }

                              // Mark complete
                              setCongratsTask(activeFocusTask.title);
                              onToggleTask(activeFocusTask.id);
                              setIsFocusTimerRunning(false);
                              setActiveFocusTask(null);
                            }}
                            className="flex-1 bg-[#34A853] hover:bg-[#2E974A] text-white font-bold text-[10.5px] py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm"
                          >
                            <Check className="w-3.5 h-3.5" /> End & Sync
                          </button>
                        </div>

                        {/* Active Cognitive Shield Banner */}
                        <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-emerald-400">
                            <Shield className="w-4 h-4 text-emerald-400 animate-pulse" />
                            <span className="text-[10px] font-bold uppercase tracking-wider">Cognitive DND active</span>
                          </div>
                          <p className="text-[9.5px] text-slate-400 leading-relaxed">
                            Only emergency contacts can ring. All system application notifications are currently muted.
                          </p>
                        </div>
                      </div>
                    ) : (
                      /* Focus block selection list */
                      <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-[#1C1B1F] uppercase tracking-wider flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-[#1A73E8]" /> Focus Blocks
                          </h4>
                          <span className="text-[9px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full font-bold">
                            Select block to start
                          </span>
                        </div>

                        <div className="space-y-2">
                          {dbState.calendarEvents.filter(e => {
                            if (!e.isFocusBlock) return false;
                            const taskRef = dbState.tasks.find(t => t.id === e.associatedTaskId);
                            return !taskRef?.completed;
                          }).map(event => {
                            const taskRef = dbState.tasks.find(t => t.id === event.associatedTaskId);
                            return (
                              <button
                                key={event.id}
                                onClick={() => {
                                  if (taskRef) {
                                    setActiveFocusTask(taskRef);
                                    setFocusTimeRemaining(taskRef.estimatedEffort * 60);
                                    setIsFocusTimerRunning(true);
                                  }
                                }}
                                className="w-full text-left bg-[#F8F9FA] hover:bg-slate-100 border border-[#E0E0E0] hover:border-[#1A73E8] p-3.5 rounded-[20px] flex items-center justify-between transition-all group"
                              >
                                <div className="flex items-center gap-2.5">
                                  <div className="w-7 h-7 rounded-lg bg-white border border-[#E0E0E0] flex items-center justify-center text-xs shrink-0 font-bold group-hover:bg-[#E8F0FE] group-hover:text-[#1A73E8] transition-colors">
                                    ⏱️
                                  </div>
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-xs font-bold text-[#1C1B1F] truncate group-hover:text-[#1A73E8]">{event.title}</span>
                                    <span className="text-[9px] text-[#5F6368] font-semibold mt-0.5">{taskRef?.category} • {event.start} - {event.end}</span>
                                  </div>
                                </div>
                                <Play className="w-3.5 h-3.5 text-[#1A73E8] opacity-0 group-hover:opacity-100 transition-opacity" />
                              </button>
                            );
                          })}

                          {dbState.calendarEvents.filter(e => {
                            if (!e.isFocusBlock) return false;
                            const taskRef = dbState.tasks.find(t => t.id === e.associatedTaskId);
                            return !taskRef?.completed;
                          }).length === 0 && (
                            <div className="text-center py-6 text-xs text-[#5F6368] italic border border-dashed border-[#E0E0E0] rounded-2xl bg-[#F8F9FA]">
                              All focus blocks completed! Add new tasks via voice to schedule focus blocks.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Emergency Contacts Guard */}
                    <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-3.5">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-[#34A853]" /> Emergency Contact List
                        </span>
                        <span className="text-[8px] bg-red-50 text-red-700 px-2 py-0.5 rounded-full font-bold uppercase">
                          Bypasses Mute
                        </span>
                      </div>

                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="Add name (e.g. Mom 👩‍👦)..."
                          value={newEmergencyName}
                          onChange={(e) => setNewEmergencyName(e.target.value)}
                          className="flex-1 text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                        />
                        <button
                          onClick={() => {
                            if (newEmergencyName.trim()) {
                              setEmergencyContacts(prev => [...prev, newEmergencyName.trim()]);
                              setNewEmergencyName("");
                            }
                          }}
                          className="bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-[10px] py-2 px-3 rounded-xl transition-all shadow-sm"
                        >
                          Add
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {emergencyContacts.map((contact, index) => (
                          <div key={index} className="flex items-center gap-1 bg-[#F1F3F4] text-[#1C1B1F] text-[10px] font-bold pl-2.5 pr-1.5 py-1 rounded-full border border-[#E0E0E0]">
                            <span>{contact}</span>
                            <button
                              onClick={() => {
                                setEmergencyContacts(prev => prev.filter((_, i) => i !== index));
                              }}
                              className="w-4 h-4 rounded-full bg-gray-200 hover:bg-red-200 text-gray-500 hover:text-red-700 text-[8px] font-black flex items-center justify-center shrink-0 cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Notification settings panel */}
                    <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="space-y-0.5">
                          <span className="text-xs font-bold text-[#1C1B1F] flex items-center gap-1.5">
                            <Bell className="w-4 h-4 text-[#FBBC04]" /> All App Notifications Settings
                          </span>
                          <span className="text-[9px] text-[#5F6368] block">Allow other app alerts even during Focus period.</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAppNotificationsOn(!appNotificationsOn)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${appNotificationsOn ? "bg-[#34A853]" : "bg-gray-300"}`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${appNotificationsOn ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {activeScreen === "reflections" && (
                  <div className="space-y-4">
                    {/* Quality Reflections Header */}
                    <div className={`${cardBg} p-4 rounded-[24px] border ${borderCol} shadow-sm relative overflow-hidden`}>
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#1A73E8]/10 to-transparent rounded-full -mr-4 -mt-4 pointer-events-none" />
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-2xl bg-[#E8F0FE] dark:bg-[#1C3D5A] text-[#1A73E8] flex items-center justify-center shadow-inner">
                          <Sparkles className="w-5 h-5 text-[#1A73E8]" />
                        </div>
                        <div>
                          <span className={`text-[9px] font-bold ${titleText} uppercase tracking-widest`}>Alignment & Tuning</span>
                          <h3 className={`text-sm font-black ${normalText} mt-0.5 leading-none`}>Reflection Journal</h3>
                        </div>
                      </div>
                    </div>

                    {/* Live Sentiment Metrics (Calculated dynamically!) */}
                    {(() => {
                      const feedbacksCount = dbState.feedbacks?.length || 0;
                      const avgAccuracy = feedbacksCount > 0 ? (dbState.feedbacks.reduce((sum, f) => sum + f.accuracyRating, 0) / feedbacksCount).toFixed(1) : "5.0";
                      const avgSchedule = feedbacksCount > 0 ? (dbState.feedbacks.reduce((sum, f) => sum + f.scheduleRating, 0) / feedbacksCount).toFixed(1) : "5.0";
                      const avgExplain = feedbacksCount > 0 ? (dbState.feedbacks.reduce((sum, f) => sum + f.explanationRating, 0) / feedbacksCount).toFixed(1) : "5.0";

                      return (
                        <div className={`${cardBg} p-4 rounded-[24px] border ${borderCol} shadow-sm space-y-3.5`}>
                          <div>
                            <span className={`text-[9px] font-bold ${mutedText} uppercase tracking-wider block`}>Average Model Alignment</span>
                            <div className="flex items-baseline gap-1.5 mt-0.5">
                              <span className={`text-3xl font-black ${normalText} tracking-tight`}>
                                {feedbacksCount > 0 ? ((parseFloat(avgAccuracy) + parseFloat(avgSchedule) + parseFloat(avgExplain)) / 3).toFixed(1) : "5.0"}
                              </span>
                              <span className={`text-xs font-bold ${mutedText}`}>/ 5.0 Rating</span>
                            </div>
                          </div>

                          {/* Individual bar breakdowns */}
                          <div className="space-y-2 text-[10.5px]">
                            <div className="space-y-1">
                              <div className={`flex justify-between font-semibold ${normalText}`}>
                                <span>Intent Accuracy</span>
                                <span className="text-[#1A73E8]">{avgAccuracy} ★</span>
                              </div>
                              <div className="w-full bg-gray-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="bg-[#1A73E8] h-full rounded-full transition-all duration-500" 
                                  style={{ width: `${(parseFloat(avgAccuracy) / 5) * 100}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className={`flex justify-between font-semibold ${normalText}`}>
                                <span>Scheduling Comfort</span>
                                <span className="text-[#34A853]">{avgSchedule} ★</span>
                              </div>
                              <div className="w-full bg-gray-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="bg-[#34A853] h-full rounded-full transition-all duration-500" 
                                  style={{ width: `${(parseFloat(avgSchedule) / 5) * 100}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className={`flex justify-between font-semibold ${normalText}`}>
                                <span>Explanation Transparency</span>
                                <span className="text-[#FBBC04]">{avgExplain} ★</span>
                              </div>
                              <div className="w-full bg-gray-100 dark:bg-slate-800 h-2 rounded-full overflow-hidden">
                                <div 
                                  className="bg-[#FBBC04] h-full rounded-full transition-all duration-500" 
                                  style={{ width: `${(parseFloat(avgExplain) / 5) * 100}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })()}

                    {/* Firestore Feedbacks section */}
                    <div className="space-y-2">
                      <div className="flex justify-between items-center px-1">
                        <h4 className={`text-xs font-bold ${normalText} flex items-center gap-1.5 uppercase tracking-wider`}>
                          <ShieldCheck className="w-4 h-4 text-[#34A853]" /> Firestore Feedback Records
                        </h4>
                        <span className="text-[10px] font-mono text-gray-500">{dbState.feedbacks?.length || 0} Entries</span>
                      </div>

                      {dbState.feedbacks && dbState.feedbacks.length > 0 ? (
                        <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                          {dbState.feedbacks.map((f) => (
                            <div key={f.id} className={`${cardBg} p-3 rounded-2xl border ${borderCol} text-[10px] space-y-1.5 shadow-sm`}>
                              <div className="flex justify-between items-center">
                                <span className={`font-bold ${normalText} truncate max-w-[150px]`}>{f.interactionTitle}</span>
                                <span className="text-[8px] text-[#34A853] font-bold bg-[#E6F4EA] dark:bg-emerald-950/40 dark:text-emerald-400 px-2 py-0.5 rounded-full">Secure Firestore Sync</span>
                              </div>
                              <div className={`flex justify-between text-[9px] ${mutedText} ${inputBg} px-2 py-1 rounded-xl border ${borderCol}`}>
                                <span>Accuracy: <strong>{f.accuracyRating}/5</strong></span>
                                <span>Schedule: <strong>{f.scheduleRating}/5</strong></span>
                                <span>Explain: <strong>{f.explanationRating}/5</strong></span>
                              </div>
                              {f.comments && (
                                <p className={`italic p-2 rounded-xl border ${borderCol} mt-1 ${
                                  darkMode ? "bg-slate-800 text-slate-300" : "bg-[#FCFDFE] text-gray-600"
                                }`}>
                                  "{f.comments}"
                                </p>
                              )}
                              <span className="text-[8px] text-gray-400 block text-right">{f.timestamp}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className={`${cardBg} p-5 rounded-2xl border ${borderCol} text-center text-[10.5px] italic shadow-sm text-[#5F6368] dark:text-slate-400`}>
                          No feedback submitted yet
                        </div>
                      )}
                    </div>

                    {/* Auto-Recovery Recommendation Banner placed below the journal */}
                    {dbState.recoveryActive && dbState.recoveryPlan ? (
                      <div className="bg-[#FFF4E5] dark:bg-[#3d2c15] border border-[#FFE0B2] dark:border-amber-950 p-4 rounded-[24px] flex flex-col gap-3 shadow-sm animate-pulseFast mt-3">
                        <div className="flex items-start gap-2 text-[#E65100]">
                          <ShieldAlert className="w-5 h-5 shrink-0 text-[#E65100]" />
                          <div>
                            <h4 className="text-[11px] font-bold uppercase tracking-wider text-[#E65100] dark:text-amber-400">Recovery Assistant Triggered</h4>
                            <p className="text-xs text-[#5F6368] dark:text-slate-300 leading-normal mt-0.5">{dbState.recoveryPlan.action}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => triggerExplainBottomSheet("Recovery Logic Recommendation", dbState.recoveryPlan?.why || "")}
                            className={`flex-1 text-[10px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1 border transition-all shadow-sm cursor-pointer ${
                              darkMode ? "bg-slate-800 hover:bg-slate-700 text-slate-200 border-slate-700" : "bg-white hover:bg-[#F1F3F4] text-[#5F6368] border-[#E0E0E0]"
                            }`}
                          >
                            <Info className="w-3.5 h-3.5 text-[#5F6368] dark:text-slate-300" /> Explain Logic
                          </button>
                          <button
                            type="button"
                            onClick={onApproveRecovery}
                            className="flex-1 bg-[#1A73E8] hover:bg-[#1665C1] text-white text-[10px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-all shadow-sm cursor-pointer"
                          >
                            Approve Re-plan
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="bg-white dark:bg-slate-900 p-4 rounded-[24px] border border-[#E0E0E0] dark:border-slate-800 shadow-sm flex flex-col gap-2 mt-3">
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                          <ShieldCheck className="w-4 h-4" />
                          <span className="text-[11px] font-bold uppercase tracking-wider">Recovery Guard Status: Idle</span>
                        </div>
                        <p className={`text-[10px] ${darkMode ? "text-slate-400" : "text-[#5F6368]"} leading-relaxed`}>
                          No active deadline risks or delayed urgent tasks identified. The self-healing cognitive loop is monitoring your calendar in the background.
                        </p>
                        <button
                          type="button"
                          onClick={onTriggerRecoveryDemo}
                          className="w-full bg-[#1A73E8]/10 hover:bg-[#1A73E8]/15 text-[#1A73E8] dark:text-[#4285F4] dark:bg-[#4285F4]/10 dark:hover:bg-[#4285F4]/15 text-[10px] font-bold py-2 px-3 rounded-xl flex items-center justify-center gap-1 transition-all cursor-pointer mt-1"
                        >
                          <ShieldAlert className="w-3.5 h-3.5" /> Simulate Deadline Risk (Test Recovery)
                        </button>
                      </div>
                    )}

                  </div>
                )}

                {activeScreen === "streak" && (
                  <div className="space-y-4">
                    {/* Page Title & Motivation Header */}
                    <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#FBBC04]/10 to-transparent rounded-full -mr-4 -mt-4 pointer-events-none" />
                      <div className="flex items-center gap-2.5">
                        <div className="p-2.5 rounded-2xl bg-[#FEF7E0] text-[#FBBC04] flex items-center justify-center shadow-inner">
                          <Flame className="w-5 h-5 fill-current animate-pulse" />
                        </div>
                        <div>
                          <span className="text-[9px] font-bold text-[#FBBC04] uppercase tracking-widest">Active Habit Loops</span>
                          <h3 className="text-sm font-black text-[#1C1B1F] mt-0.5 leading-none">Habit Streak Hub</h3>
                        </div>
                      </div>
                      <p className="text-[10px] text-[#5F6368] leading-relaxed mt-2.5">
                        Keep the loop active!
                      </p>
                    </div>

                    {/* Streak Stats Widget */}
                    <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-3.5">
                      <div className="flex items-center justify-between">
                        <div className="space-y-0.5">
                          <span className="text-[9px] font-bold text-[#5F6368] uppercase tracking-wider block">Your Performance</span>
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-3xl font-black text-[#1C1B1F] tracking-tight">{dbState.streak}</span>
                            <span className="text-xs font-bold text-[#5F6368]">Consecutive Days</span>
                          </div>
                        </div>
                        
                        {/* Flame animation circle */}
                        <div className="relative w-14 h-14 rounded-full flex items-center justify-center bg-gradient-to-tr from-[#FEF7E0] to-[#FFF8E1] border-2 border-[#FBBC04]/20 shadow-sm">
                          <span className="text-2xl">🔥</span>
                          <span className="absolute -bottom-1 -right-1 bg-[#34A853] text-white rounded-full px-1.5 py-0.5 text-[7px] font-black border border-white">
                            ACTIVE
                          </span>
                        </div>
                      </div>

                      {/* Streak Alert Message */}
                      {(() => {
                        const todayTasks = dbState.tasks.filter(t => 
                          t.deadline.toLowerCase().includes("today") || 
                          t.deadline.toLowerCase().includes("tonight")
                        );
                        const totalToday = todayTasks.length;
                        const completedToday = todayTasks.filter(t => t.completed).length;
                        const incompleteToday = totalToday - completedToday;

                        if (dbState.streak === 0) {
                          return (
                            <div className="bg-[#FCE8E6] border border-[#FAD2CF] p-3 rounded-2xl text-[10.5px] text-[#C5221F] font-semibold flex items-start gap-2">
                              <span className="text-sm shrink-0">⚠️</span>
                              <div>
                                <p>Your streak has reset to 0.</p>
                                <p className="text-[9.5px] font-normal text-[#C5221F]/90 mt-0.5">Finish scheduled intentions to restart your habit multiplier!</p>
                              </div>
                            </div>
                          );
                        } else if (incompleteToday > 0) {
                          return (
                            <div className="bg-[#FFF4E5] border border-[#FFE0B2] p-3 rounded-2xl text-[10.5px] text-[#B06000] font-semibold flex items-start gap-2">
                              <span className="text-sm shrink-0">🚨</span>
                              <div>
                                <p>Streak At Risk! {incompleteToday} task{incompleteToday > 1 ? 's' : ''} left today.</p>
                                <p className="text-[9.5px] font-normal text-[#B06000]/90 mt-0.5">Complete all today/tonight tasks to increase your streak to {dbState.streak + 1}!</p>
                              </div>
                            </div>
                          );
                        } else {
                          return (
                            <div className="bg-[#E6F4EA] border border-[#A3E2B9] p-3 rounded-2xl text-[10.5px] text-[#137333] font-semibold flex items-start gap-2">
                              <span className="text-sm shrink-0">✅</span>
                              <div>
                                <p>Streak Secure! All daily goals completed.</p>
                                <p className="text-[9.5px] font-normal text-[#137333]/90 mt-0.5">Your streak is safe at {dbState.streak} days. Simulate Day End to lock it in!</p>
                              </div>
                            </div>
                          );
                        }
                      })()}

                      {/* Sandbox End-of-Day simulator */}
                      <div className="bg-gray-50 border border-[#F1F3F4] p-3 rounded-2xl flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-[#5F6368] uppercase">PM Simulation sandbox</span>
                          <span className="text-[8px] bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded font-mono">11:59 PM</span>
                        </div>
                        <p className="text-[9.5px] text-[#5F6368] leading-tight">
                          Manually test streak validation logic by triggering an artificial midnight transition check.
                        </p>
                        <button
                          type="button"
                          onClick={onSimulateDayEnd}
                          className="w-full bg-white hover:bg-gray-100 text-[#1A73E8] font-bold text-[10.5px] py-2 rounded-xl border border-[#1A73E8]/30 transition-all cursor-pointer shadow-sm text-center"
                        >
                          Simulate Midnight Transition ⏳
                        </button>
                      </div>

                      {/* Social habit connections */}
                      <div className="bg-white p-4 rounded-[24px] border border-[#E0E0E0] shadow-sm space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-[#1C1B1F] uppercase tracking-wider flex items-center gap-1.5">
                            <Users className="w-4 h-4 text-[#1A73E8]" /> Social Connections
                          </h4>
                        </div>

                        {/* Connection buttons */}
                        <div className="w-full">
                          <button
                            type="button"
                            onClick={() => {
                              const nextState = !whatsappConnected;
                              setWhatsappConnected(nextState);
                              localStorage.setItem("momentum_whatsapp_connected", String(nextState));
                              setNudgeMessage(nextState ? "Connected to WhatsApp successfully! 🟢" : "Disconnected WhatsApp connection.");
                              setTimeout(() => setNudgeMessage(null), 3000);
                            }}
                            className={`w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl text-[10px] font-bold border transition-all ${
                              whatsappConnected 
                                ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                                : "bg-white hover:bg-[#F8F9FA] border-gray-200 text-[#5F6368]"
                            }`}
                          >
                            <span>🟢</span> {whatsappConnected ? "WhatsApp Linked" : "Link WhatsApp"}
                          </button>
                        </div>

                        {/* Friend add form & list - only shown if WhatsApp is connected */}
                        {whatsappConnected ? (
                          <div className="space-y-3 pt-2 border-t border-[#F1F3F4]">
                            <div className="flex justify-between items-center">
                              <span className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">
                                Add Friend & Sync Streaks
                              </span>
                            </div>

                            <div className="flex gap-2">
                              <input
                                type="text"
                                placeholder="Friend's full name..."
                                value={newFriendName}
                                onChange={(e) => setNewFriendName(e.target.value)}
                                className="flex-1 text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-1.5 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  if (newFriendName.trim()) {
                                    const newF = {
                                      id: `f-${Date.now()}`,
                                      name: newFriendName.trim(),
                                      streak: Math.floor(Math.random() * 5) + 1,
                                      avatar: "👤",
                                      platform: "whatsapp",
                                      lastActive: "Active now",
                                      status: "Just connected! 👋"
                                    };
                                    setFriendsList(prev => [...prev, newF]);
                                    setNewFriendName("");
                                    setNudgeMessage(`Added ${newF.name} to your motivation list!`);
                                    setTimeout(() => setNudgeMessage(null), 3000);
                                  }
                                }}
                                className="bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-[10px] py-2 px-3 rounded-xl transition-all shadow-sm"
                              >
                                Add
                              </button>
                            </div>

                            {/* Friends list */}
                            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                              {friendsList.map((friend) => (
                                <div key={friend.id} className="bg-[#F8F9FA] border border-[#E0E0E0] p-3 rounded-2xl flex flex-col gap-2 transition-all">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2.5 min-w-0">
                                      <span className="text-lg">{friend.avatar}</span>
                                      <div className="flex flex-col min-w-0">
                                        <span className="text-xs font-bold text-[#1C1B1F] truncate">{friend.name}</span>
                                        <span className="text-[8px] text-[#5F6368] font-semibold">
                                          {friend.lastActive}
                                        </span>
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0 bg-[#FFF4E5] border border-[#FFE0B2] px-2 py-0.5 rounded-full text-[10px] font-black text-[#E65100]">
                                      <span>🔥</span>
                                      <span>{friend.streak}</span>
                                    </div>
                                  </div>

                                  <p className="text-[9.5px] italic text-[#5F6368] px-1">
                                    "{friend.status}"
                                  </p>

                                  <div className="flex gap-2 pt-1.5 border-t border-dashed border-[#E0E0E0]">
                                    {(() => {
                                      const hasCompletedToday = friend.streak > 0 && 
                                        (friend.status.toLowerCase().includes("completed") || 
                                         friend.status.toLowerCase().includes("killed") || 
                                         friend.status.toLowerCase().includes("success") || 
                                         friend.status.toLowerCase().includes("done"));
                                      
                                      if (hasCompletedToday) {
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setNudgeMessage(`👋 Sent a high-five to ${friend.name}! Keeping the habit streak burning!`);
                                              setTimeout(() => setNudgeMessage(null), 3000);
                                            }}
                                            className="flex-1 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-[#34A853] dark:text-emerald-400 font-black text-[9px] py-1.5 px-2 rounded-lg border border-[#34A853]/20 flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                                          >
                                            👋 Send Hi-Fi
                                          </button>
                                        );
                                      } else {
                                        return (
                                          <button
                                            type="button"
                                            onClick={() => {
                                              setNudgeMessage(`🔔 Sent a gentle nudge to ${friend.name} to complete their scheduled focus blocks!`);
                                              setTimeout(() => setNudgeMessage(null), 3000);
                                            }}
                                            className="flex-1 bg-white dark:bg-slate-800 hover:bg-gray-100 dark:hover:bg-slate-700 text-[#EA4335] dark:text-rose-400 font-black text-[9px] py-1.5 px-2 rounded-lg border border-[#EA4335]/20 flex items-center justify-center gap-1 shadow-sm transition-all cursor-pointer"
                                          >
                                            🔔 Nudge Friend
                                          </button>
                                        );
                                      }
                                    })()}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : (
                          <div className="bg-[#F8F9FA] p-4 rounded-2xl border border-dashed border-gray-200 text-center text-[10px] text-gray-500 italic">
                            Link WhatsApp to add contacts, see their performance, send encouraging hi-fives, or nudge them when lagging!
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Real-time speech input drawer */}
              {isListening && (
                <div className="absolute bottom-16 inset-x-0 bg-white border-t border-[#E0E0E0] p-4 flex flex-col items-center gap-3 z-50 animate-slideUp shadow-[0_-8px_24px_rgba(0,0,0,0.06)]">
                  {/* Speech ripples */}
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-6 rounded-full bg-[#4285F4] animate-bounce" style={{ animationDelay: "0s" }} />
                    <span className="w-1.5 h-10 rounded-full bg-[#EA4335] animate-bounce" style={{ animationDelay: "0.15s" }} />
                    <span className="w-1.5 h-4 rounded-full bg-[#FBBC04] animate-bounce" style={{ animationDelay: "0.3s" }} />
                    <span className="w-1.5 h-8 rounded-full bg-[#34A853] animate-bounce" style={{ animationDelay: "0.45s" }} />
                    <span className="w-1.5 h-5 rounded-full bg-[#4285F4] animate-bounce" style={{ animationDelay: "0.6s" }} />
                  </div>
                  <div className="text-center">
                    <div className="text-[10px] font-bold text-[#1A73E8] uppercase tracking-wider">Voice Assistant Listening</div>
                    <div className="text-[11px] text-[#1C1B1F] mt-1 italic font-medium">"{speechTranscript}"</div>
                  </div>
                </div>
              )}

              {/* Voice Review and Spelling Correction Dialog */}
              {showSpeechReview && (
                <div className="absolute bottom-16 inset-x-0 bg-white border-t border-[#E0E0E0] p-4.5 flex flex-col gap-3.5 z-50 animate-slideUp shadow-[0_-8px_32px_rgba(0,0,0,0.12)] rounded-t-[28px] dark:bg-slate-900 dark:border-slate-800">
                  <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800/80 pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#1A73E8] animate-pulse" />
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1A73E8] dark:text-[#4285F4]">Align Voice Intent</span>
                    </div>
                    <span className="text-[9px] text-[#5F6368] dark:text-slate-400 font-extrabold bg-gray-100 dark:bg-slate-800 px-2.5 py-0.5 rounded-full uppercase tracking-wider">Review & Edit</span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] font-bold text-gray-500 dark:text-slate-400 uppercase tracking-wider">
                      Transcribed Intention (Tap to correct any mic typos)
                    </label>
                    <textarea
                      value={reviewedText}
                      onChange={(e) => setReviewedText(e.target.value)}
                      rows={3}
                      className="w-full text-xs font-semibold p-3 bg-[#F8F9FA] dark:bg-slate-800 border border-[#E0E0E0] dark:border-slate-750 rounded-2xl text-[#1C1B1F] dark:text-slate-100 placeholder-gray-400 focus:outline-none focus:border-[#1A73E8] dark:focus:border-[#4285F4] leading-relaxed resize-none shadow-inner"
                      placeholder="What did you want to schedule? Correct any misheard words here..."
                    />
                  </div>

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSpeechReview(false);
                        setReviewedText("");
                      }}
                      className="flex-1 py-2.5 px-3 bg-[#F1F3F4] dark:bg-slate-800 hover:bg-[#E8F0FE] text-gray-700 dark:text-slate-300 rounded-xl text-[10px] font-bold transition-all cursor-pointer border border-transparent hover:border-[#1A73E8]/10"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowSpeechReview(false);
                        onProcessVoice(reviewedText);
                        setReviewedText("");
                      }}
                      disabled={!reviewedText.trim() || processingVoice}
                      className="flex-1 py-2.5 px-3 bg-[#1A73E8] hover:bg-[#1665C1] disabled:bg-gray-200 disabled:text-gray-400 text-white rounded-xl text-[10px] font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <Sparkles className="w-3.5 h-3.5 shrink-0 text-white" /> AI Schedule Task
                    </button>
                  </div>
                </div>
              )}

              {/* Floating Voice Action Button & Bottom Tab Bar */}
              <div className="absolute bottom-0 inset-x-0 h-16 bg-white border-t border-[#E0E0E0] flex items-center justify-around px-4 z-45 shrink-0 shadow-[0_-4px_16px_rgba(0,0,0,0.04)]">
                <button
                  onClick={() => setActiveScreen("dashboard")}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeScreen === "dashboard" ? "text-[#1A73E8]" : "text-[#5F6368] hover:text-[#1A73E8]"}`}
                >
                  <BarChart2 className="w-5 h-5" />
                  <span className="text-[9px] font-semibold">Dashboard</span>
                </button>

                <button
                  onClick={() => setActiveScreen("focus")}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeScreen === "focus" ? "text-[#1A73E8]" : "text-[#5F6368] hover:text-[#1A73E8]"}`}
                >
                  <Timer className="w-5 h-5" />
                  <span className="text-[9px] font-semibold">Focus</span>
                </button>

                {/* Pulsing FAB in the middle */}
                <button
                  onClick={toggleListening}
                  disabled={processingVoice}
                  className={`relative -top-5 w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                    isListening ? "bg-[#EA4335] shadow-[#EA4335]/25" : "bg-[#1A73E8] shadow-[#1A73E8]/25"
                  } shadow-lg hover:scale-105 active:scale-95 disabled:opacity-50`}
                >
                  {processingVoice ? (
                    <RefreshCw className="w-6 h-6 text-white animate-spin" />
                  ) : (
                    <Mic className="w-6 h-6 text-white" />
                  )}
                  {!isListening && !processingVoice && (
                    <span className="absolute inset-0 rounded-full border border-[#1A73E8] animate-ping opacity-25" />
                  )}
                </button>

                <button
                  onClick={() => setActiveScreen("streak")}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeScreen === "streak" ? "text-[#FBBC04]" : "text-[#5F6368] hover:text-[#FBBC04]"}`}
                >
                  <Flame className={`w-5 h-5 ${activeScreen === "streak" ? "fill-[#FBBC04]" : ""}`} />
                  <span className="text-[9px] font-semibold">Streak</span>
                </button>

                <button
                  onClick={() => setActiveScreen("reflections")}
                  className={`flex flex-col items-center gap-1 transition-colors ${activeScreen === "reflections" ? "text-[#1A73E8]" : "text-[#5F6368] hover:text-[#1A73E8]"}`}
                >
                  <Sparkles className="w-5 h-5" />
                  <span className="text-[9px] font-semibold">Reflections</span>
                </button>
              </div>

              {/* Interactive Material Bottom Sheet for Explainable AI ("Why?") & Feedback */}
              {showBottomSheet && bottomSheetContent && (
                <div className="absolute inset-0 bg-black/40 z-50 flex flex-col justify-end">
                  <div className={`${darkMode ? "bg-slate-900 border-t border-slate-800" : "bg-white border-t border-[#E0E0E0]"} rounded-t-[28px] p-5 max-h-[85%] overflow-y-auto space-y-3.5 shadow-2xl scrollbar-none animate-slideUp`}>
                    {/* Header handle drag bar */}
                    <div className={`w-12 h-1 ${darkMode ? "bg-slate-700" : "bg-[#E0E0E0]"} rounded-full mx-auto shrink-0`} />
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-bold text-[#1A73E8] uppercase tracking-widest">Explainable AI Insight</span>
                        <h3 className={`text-sm font-black ${normalText} mt-0.5 leading-tight`}>{bottomSheetContent.title}</h3>
                      </div>
                      <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full uppercase ${
                        darkMode ? "bg-[#1C3D5A] text-[#ADCEFF]" : "bg-[#E6F4EA] text-[#34A853]"
                      }`}>Cognitive Trace</span>
                    </div>

                    <div className={`${inputBg} p-3.5 rounded-2xl border ${borderCol} font-sans text-xs ${normalText} leading-relaxed shadow-inner`}>
                      <strong className="text-[#1A73E8] block text-[10px] font-bold uppercase tracking-wider mb-1">RATIONALE:</strong>
                      {bottomSheetContent.why}
                    </div>

                    {/* Feedback Rating Section */}
                    <div className={`border-t ${dividerCol} pt-3 space-y-3`}>
                      {feedbackSuccess ? (
                        <div className="bg-[#E6F4EA] dark:bg-emerald-950/40 text-[#137333] dark:text-emerald-400 p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-1 border border-[#A3E2B9] dark:border-emerald-900 animate-fadeIn">
                          <Check className="w-8 h-8 text-[#137333] bg-white p-1 rounded-full shadow-sm" />
                          <span className="text-xs font-bold mt-1">Feedback persisting to Firestore...</span>
                          <span className="text-[9px] opacity-80">Thank you! Your feedback helps tune our Gemini agents.</span>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-1">
                            <Star className="w-4 h-4 text-[#FBBC04] fill-[#FBBC04]" />
                            <span className={`text-[11px] font-bold ${normalText} uppercase tracking-wider`}>Rate this AI Interaction</span>
                          </div>

                          <div className="space-y-2 text-xs">
                            {/* Category 1 */}
                            <div className={`flex justify-between items-center ${inputBg} p-2 rounded-xl border ${borderCol}`}>
                              <span className={`text-[10px] ${mutedText} font-medium`}>Task Accuracy</span>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setAccuracyRating(star)}
                                    className="focus:outline-none"
                                  >
                                    <Star className={`w-3.5 h-3.5 ${star <= accuracyRating ? "text-[#FBBC04] fill-[#FBBC04]" : "text-gray-300"}`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Category 2 */}
                            <div className={`flex justify-between items-center ${inputBg} p-2 rounded-xl border ${borderCol}`}>
                              <span className={`text-[10px] ${mutedText} font-medium`}>Schedule Relevance</span>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setScheduleRating(star)}
                                    className="focus:outline-none"
                                  >
                                    <Star className={`w-3.5 h-3.5 ${star <= scheduleRating ? "text-[#FBBC04] fill-[#FBBC04]" : "text-gray-300"}`} />
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Category 3 */}
                            <div className={`flex justify-between items-center ${inputBg} p-2 rounded-xl border ${borderCol}`}>
                              <span className={`text-[10px] ${mutedText} font-medium`}>Explanation Clarity</span>
                              <div className="flex gap-1">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    key={star}
                                    type="button"
                                    onClick={() => setExplanationRating(star)}
                                    className="focus:outline-none"
                                  >
                                    <Star className={`w-3.5 h-3.5 ${star <= explanationRating ? "text-[#FBBC04] fill-[#FBBC04]" : "text-gray-300"}`} />
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-1">
                            <textarea
                              placeholder="Any comments or optimization tips for the AI?"
                              value={feedbackComments}
                              onChange={(e) => setFeedbackComments(e.target.value)}
                              rows={2}
                              className={`w-full text-[10px] ${inputBg} border ${borderCol} rounded-xl px-3 py-2 ${normalText} focus:outline-none focus:border-[#1A73E8] ${inputPlaceholder} leading-normal`}
                            />
                          </div>

                          <div className="flex gap-2">
                            <button
                              onClick={() => setShowBottomSheet(false)}
                              className={`flex-1 border ${borderCol} ${btnMuted} font-bold text-[11px] py-2 rounded-xl transition-all`}
                            >
                              Cancel
                            </button>
                            <button
                              onClick={submitFeedbackAction}
                              disabled={submittingFeedback}
                              className="flex-1 bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-[11px] py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                            >
                              {submittingFeedback ? (
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                "Submit to Firestore"
                              )}
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Edit Task Bottom Sheet */}
              {showEditSheet && editingTask && (
                <div className="absolute inset-0 bg-black/40 z-50 flex flex-col justify-end">
                  <div className="bg-white border-t border-[#E0E0E0] rounded-t-[28px] p-5 max-h-[90%] overflow-y-auto space-y-4 shadow-2xl scrollbar-none animate-slideUp">
                    {/* Header handle drag bar */}
                    <div className="w-12 h-1 bg-[#E0E0E0] rounded-full mx-auto shrink-0 mb-1" />
                    
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[9px] font-bold text-[#1A73E8] uppercase tracking-widest">Momentum Task Engine</span>
                        <h3 className="text-sm font-black text-[#1C1B1F] mt-0.5 leading-tight">Edit Task & Intentions</h3>
                      </div>
                      <span className="text-[8px] text-[#34A853] font-bold bg-[#E6F4EA] px-2 py-0.5 rounded-full uppercase">Adaptive Parameters</span>
                    </div>

                    <div className="space-y-3.5 text-xs">
                      {/* Title */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Task Title / Subject</label>
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                        />
                      </div>

                      {/* Deadline */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Due Date & Time (Deadline)</label>
                        <input
                          type="text"
                          value={editDeadline}
                          onChange={(e) => setEditDeadline(e.target.value)}
                          className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {/* Category */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Category</label>
                          <select
                            value={editCategory}
                            onChange={(e) => setEditCategory(e.target.value)}
                            className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                          >
                            <option value="General">General</option>
                            <option value="Education">Education</option>
                            <option value="Utilities">Utilities</option>
                          </select>
                        </div>

                        {/* Priority */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Priority</label>
                          <select
                            value={editPriority}
                            onChange={(e) => setEditPriority(e.target.value as any)}
                            className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                          >
                            <option value="Critical">Critical</option>
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        {/* Estimated Effort */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Effort (Minutes)</label>
                          <input
                            type="number"
                            value={editEffort}
                            onChange={(e) => setEditEffort(Number(e.target.value))}
                            className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                          />
                        </div>

                        {/* Energy Requirement */}
                        <div className="flex flex-col gap-1">
                          <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Energy level</label>
                          <select
                            value={editEnergy}
                            onChange={(e) => setEditEnergy(e.target.value as any)}
                            className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                          >
                            <option value="High">High</option>
                            <option value="Medium">Medium</option>
                            <option value="Low">Low</option>
                          </select>
                        </div>
                      </div>

                      {/* Milestones */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">Task Milestones (One per line)</label>
                        <textarea
                          rows={3}
                          value={editMilestones}
                          onChange={(e) => setEditMilestones(e.target.value)}
                          placeholder="Milestone 1&#10;Milestone 2&#10;Milestone 3"
                          className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8] placeholder-gray-400"
                        />
                      </div>

                      {/* Why rationale */}
                      <div className="flex flex-col gap-1">
                        <label className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider">AI Scheduling Rationale</label>
                        <textarea
                          rows={2}
                          value={editWhy}
                          onChange={(e) => setEditWhy(e.target.value)}
                          className="w-full text-xs bg-[#F8F9FA] border border-[#E0E0E0] rounded-xl px-3 py-2 text-[#1C1B1F] focus:outline-none focus:border-[#1A73E8]"
                        />
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          setShowEditSheet(false);
                          setEditingTask(null);
                        }}
                        className="flex-1 border border-[#E0E0E0] hover:bg-gray-50 text-gray-600 font-bold text-[11px] py-2.5 rounded-xl transition-all cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveEdit}
                        disabled={savingEdit || !editTitle.trim()}
                        className="flex-1 bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-[11px] py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 disabled:opacity-50 cursor-pointer"
                      >
                        {savingEdit ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          "Save Changes"
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}
              {/* Congratulations Popup Overlay */}
              {congratsTask && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-50 transition-all">
                  <div className="bg-white rounded-[28px] p-6 text-center shadow-2xl border border-amber-200 flex flex-col items-center gap-4 max-w-[270px] w-full animate-bounceOnce">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 flex items-center justify-center shadow-lg relative">
                      <Star className="w-8 h-8 text-white fill-current" />
                      <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center animate-ping" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#1C1B1F] flex items-center justify-center gap-1">
                        Task Complete! 🎉
                      </h3>
                      <p className="text-[11px] text-[#5F6368] mt-1 leading-relaxed">
                        Incredible work! You've crossed off all milestones and successfully executed:
                      </p>
                      <p className="text-xs font-bold text-[#1A73E8] mt-2 bg-[#E8F0FE] px-3 py-1.5 rounded-xl border border-[#1A73E8]/10">
                        {congratsTask}
                      </p>
                      <p className="text-[9px] text-[#34A853] font-bold mt-2 flex items-center justify-center gap-1">
                        <Check className="w-3 h-3" /> Momentum Score boosted!
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCongratsTask(null)}
                      className="w-full bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-[11px] py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Awesome, thanks!
                    </button>
                  </div>
                </div>
              )}

              {/* Intro Guide Modal */}
              {showInfoModal && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-50 transition-all">
                  <div className={`rounded-[28px] p-5 shadow-2xl border flex flex-col gap-4 max-w-[280px] w-full max-h-[85%] overflow-y-auto scrollbar-none animate-bounceOnce ${
                    darkMode ? "bg-slate-900 border-slate-800 text-slate-100 shadow-slate-950" : "bg-white border-gray-100 text-[#1C1B1F] shadow-slate-200"
                  }`}>
                    <div className="flex items-center gap-2 pb-2 border-b border-gray-100 dark:border-slate-800">
                      <div className="p-1.5 rounded-xl bg-blue-50 dark:bg-[#1C3D5A] text-[#1A73E8]">
                        <HelpCircle className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs font-black uppercase tracking-wider">
                        Momentum AI Guide
                      </h3>
                    </div>

                    <div className="space-y-3.5 text-[10.5px] leading-relaxed">
                      {/* Section 1 */}
                      <div className="space-y-1">
                        <h4 className="font-bold text-[#1A73E8] dark:text-[#4285F4] flex items-center gap-1">
                          🎙️ Speak Your Intentions
                        </h4>
                        <p className={darkMode ? "text-slate-300" : "text-[#5F6368]"}>
                          Momentum AI bypasses tedious form entries. Just speak or type your raw daily intentions (e.g., "I need to complete my project presentation by Friday"). Our cognitive voice loop will parse parameters and place a dedicated Focus Block on your Google Calendar.
                        </p>
                      </div>

                      {/* Section 2 */}
                      <div className="space-y-1">
                        <h4 className="font-bold text-[#34A853] flex items-center gap-1">
                          ⚡ Tune the Cognitive Loop
                        </h4>
                        <p className={darkMode ? "text-slate-300" : "text-[#5F6368]"}>
                          Tuning happens automatically via your alignment reviews. Click on any task's <span className="font-bold">"Rate" button</span> to view the model's scheduling context and submit feedback. You can submit star ratings to evaluate accuracy, scheduling, and explanations in real-time. This updates the local weights instantly!
                        </p>
                      </div>

                      {/* Section 3 */}
                      <div className="space-y-1">
                        <h4 className="font-bold text-[#FBBC04] flex items-center gap-1">
                          🔄 Risk Recovery Safeguards
                        </h4>
                        <p className={darkMode ? "text-slate-300" : "text-[#5F6368]"}>
                          If context delays are identified, our autonomous assistant triggers a re-planning strategy to protect your streaks before midnight.
                        </p>
                      </div>

                      {/* Section 3.5 */}
                      <div className="space-y-1">
                        <h4 className="font-bold text-[#E65100] dark:text-[#F2994A] flex items-center gap-1">
                          🔥 Habit Streak Loops
                        </h4>
                        <p className={darkMode ? "text-slate-300" : "text-[#5F6368]"}>
                          Completing tasks on schedule generates Momentum. Incomplete tasks scheduled for "Today" or "Tonight" will break your streak at midnight.
                        </p>
                      </div>

                      {/* Section 4 */}
                      <div className="p-3 bg-[#F8F9FA] dark:bg-slate-800/50 rounded-2xl border border-gray-200 dark:border-slate-800 text-[10px] space-y-1">
                        <h4 className="font-bold flex items-center gap-1 text-[#1C1B1F] dark:text-slate-100">
                          🔒 Privacy & Trust Promise
                        </h4>
                        <p className={darkMode ? "text-slate-300" : "text-[#5F6368]"}>
                          Your reflections and task metadata are synced to secure, end-to-end sandbox storage. No raw speech waves or personal identifiers are sold, leased, or utilized in public AI training models.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowInfoModal(false)}
                      className="w-full bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Got it, thanks!
                    </button>
                  </div>
                </div>
              )}

              {/* Account Modal */}
              {showAccountModal && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-50 transition-all">
                  <div className={`rounded-[28px] p-5 text-center shadow-2xl border flex flex-col items-center gap-4 max-w-[270px] w-full animate-bounceOnce ${
                    darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-gray-100 text-[#1C1B1F]"
                  }`}>
                    <div className="relative">
                      <div className="w-14 h-14 rounded-full bg-[#1A73E8]/10 dark:bg-blue-950/50 flex items-center justify-center text-[#1A73E8] dark:text-blue-400 shadow-inner">
                        <User className="w-8 h-8" />
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-emerald-500 text-white p-1 rounded-full border-2 border-white dark:border-slate-900">
                        <ShieldCheck className="w-3 h-3" />
                      </div>
                    </div>

                    <div className="w-full">
                      <h3 className="text-sm font-black text-[#1C1B1F] dark:text-slate-100">Anjali Sharma</h3>
                      <p className={`text-[10px] mt-0.5 ${darkMode ? "text-slate-400" : "text-[#5F6368]"}`}>
                        {authEmail || "shahanjali072@gmail.com"}
                      </p>
                    </div>

                    <div className="w-full bg-[#F8F9FA] dark:bg-slate-800/50 p-3 rounded-2xl border border-gray-200 dark:border-slate-800 text-left space-y-2 text-[10.5px]">
                      <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-1.5">
                        <span className="font-bold text-[#5F6368] dark:text-slate-400">Account Role</span>
                        <span className="font-medium text-[#1C1B1F] dark:text-slate-100">AI Architect (VIP)</span>
                      </div>
                      
                      <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-1.5">
                        <span className="font-bold text-[#5F6368] dark:text-slate-400">Momentum Engine</span>
                        <span className="font-bold text-[#1A73E8] dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-1.5 py-0.5 rounded text-[9px]">
                          ⚡ {dbState.momentumScore} XP
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-1.5">
                        <span className="font-bold text-[#5F6368] dark:text-slate-400">Focus Streak</span>
                        <span className="font-bold text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/50 px-1.5 py-0.5 rounded text-[9px]">
                          🔥 {dbState.streak} Days
                        </span>
                      </div>

                      <div className="flex justify-between items-center border-b border-gray-100 dark:border-slate-800 pb-1.5">
                        <span className="font-bold text-[#5F6368] dark:text-slate-400">WhatsApp Sync</span>
                        <span className={`font-bold px-1.5 py-0.5 rounded text-[9px] ${
                          whatsappConnected 
                            ? "text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50" 
                            : "text-gray-500 dark:text-slate-400 bg-gray-100 dark:bg-slate-800"
                        }`}>
                          {whatsappConnected ? "Connected" : "Linked"}
                        </span>
                      </div>

                      <div className="flex justify-between items-center pt-0.5">
                        <span className="font-bold text-[#5F6368] dark:text-slate-400">Cloud Host</span>
                        <span className="font-mono text-gray-500 text-[9.5px]">Firebase Live Auth</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowAccountModal(false)}
                      className="w-full bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Close Profile
                    </button>
                  </div>
                </div>
              )}

              {/* Settings Modal */}
              {showSettingsModal && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-6 z-50 transition-all">
                  <div className={`rounded-[28px] p-5 shadow-2xl border flex flex-col gap-4 max-w-[270px] w-full animate-bounceOnce ${
                    darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-gray-100 text-[#1C1B1F]"
                  }`}>
                    <div className="flex items-center gap-2 pb-1.5 border-b border-gray-100 dark:border-slate-800">
                      <div className="p-1 rounded-lg bg-yellow-50 dark:bg-[#3d3215] text-[#FBBC04]">
                        <Settings className="w-4 h-4" />
                      </div>
                      <h3 className="text-xs font-black uppercase tracking-wider">
                        Settings Options
                      </h3>
                    </div>

                    <div className="space-y-3 text-xs">
                      {/* Dark Mode Toggle */}
                      <div className="flex justify-between items-center bg-[#F8F9FA] dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-200 dark:border-slate-800">
                        <div className="flex flex-col">
                          <span className="font-bold text-[11px]">Dark Mode Theme</span>
                          <span className="text-[9px] text-[#5F6368] dark:text-slate-400">Optimized for low-light focus</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            const nextMode = !darkMode;
                            setDarkMode(nextMode);
                            localStorage.setItem("momentum_dark_mode", String(nextMode));
                          }}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${darkMode ? "bg-[#34A853]" : "bg-gray-300"}`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${darkMode ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>

                      {/* Google Calendar Status Check */}
                      <div className="bg-[#F8F9FA] dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-200 dark:border-slate-800 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#1A73E8] dark:text-blue-400" />
                            <span className="font-bold text-[11px]">Google Calendar</span>
                          </div>
                          <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/50 px-1.5 py-0.5 rounded">
                            Connected
                          </span>
                        </div>
                        <div className="text-[9.5px] text-[#5F6368] dark:text-slate-400 space-y-1">
                          <div className="flex justify-between">
                            <span>OAuth Scopes:</span>
                            <span className="font-mono text-[8px] bg-gray-100 dark:bg-slate-800 px-1 rounded text-right truncate max-w-[130px]" title="https://www.googleapis.com/auth/calendar.events">calendar.events</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Synced Blocks:</span>
                            <span className="font-bold text-gray-800 dark:text-gray-200">
                              {dbState.calendarEvents.filter(e => e.isFocusBlock).length} active focus blocks
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span>Last Verified:</span>
                            <span className="font-semibold text-[#1A73E8] dark:text-blue-400">
                              {gcalLastChecked}
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={handleCheckGCal}
                          disabled={gcalChecking}
                          className="w-full bg-[#1A73E8]/10 hover:bg-[#1A73E8]/20 dark:bg-blue-950/40 dark:hover:bg-blue-950/60 text-[#1A73E8] dark:text-blue-300 font-bold text-[9px] py-1.5 rounded-lg border border-[#1A73E8]/20 transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {gcalChecking ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin" />
                              Verifying API client...
                            </>
                          ) : (
                            <>
                              <RefreshCw className="w-3 h-3" />
                              Verify GCal Integration
                            </>
                          )}
                        </button>
                      </div>

                      {/* Notification Setting */}
                      <div className="flex justify-between items-center bg-[#F8F9FA] dark:bg-slate-800/50 p-2.5 rounded-xl border border-gray-200 dark:border-slate-800">
                        <div className="flex flex-col">
                          <span className="font-bold text-[11px]">Focus DND Guard</span>
                          <span className="text-[9px] text-[#5F6368] dark:text-slate-400">Block outside distraction alerts</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setAppNotificationsOn(!appNotificationsOn)}
                          className={`relative inline-flex h-5 w-10 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${!appNotificationsOn ? "bg-[#34A853]" : "bg-gray-300"}`}
                        >
                          <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${!appNotificationsOn ? "translate-x-5" : "translate-x-0"}`} />
                        </button>
                      </div>

                      {/* Reset Simulator State */}
                      <button
                        type="button"
                        onClick={() => {
                          handleResetSimulator();
                          setShowSettingsModal(false);
                        }}
                        className="w-full text-center text-[10.5px] font-bold text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50 border border-red-200 dark:border-red-950/80 py-2 rounded-xl transition-all cursor-pointer"
                      >
                        Reset Application Database
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSettingsModal(false)}
                      className="w-full bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer"
                    >
                      Done
                    </button>
                  </div>
                </div>
              )}

              {/* History Modal */}
              {showHistoryModal && (
                <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-50 transition-all">
                  <div className={`rounded-[28px] p-5 shadow-2xl border flex flex-col gap-3.5 max-w-[285px] w-full max-h-[500px] h-full animate-bounceOnce ${
                    darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-gray-100 text-[#1C1B1F]"
                  }`}>
                    <div className="flex items-center justify-between pb-2 border-b border-gray-100 dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <div className="p-1.5 rounded-xl bg-red-50 dark:bg-red-950/40 text-[#EA4335]">
                          <History className="w-4 h-4" />
                        </div>
                        <h3 className="text-xs font-black uppercase tracking-wider">
                          Task History
                        </h3>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowHistoryModal(false)}
                        className={`p-1.5 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-500 hover:text-gray-700 dark:text-slate-400 dark:hover:text-slate-200 cursor-pointer`}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-4 pr-1 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-slate-800">
                      {/* Completed Tasks History Section */}
                      <div className="space-y-2">
                        <div className="flex justify-between items-center px-1">
                          <h4 className={`text-[10px] font-bold ${normalText} flex items-center gap-1 uppercase tracking-wider`}>
                            <CheckCircle className="w-3.5 h-3.5 text-[#34A853]" /> Completed Tasks
                          </h4>
                          <span className="text-[9px] font-mono text-gray-500">{(dbState.tasks || []).filter(t => t.completed).length} Items</span>
                        </div>

                        {dbState.tasks && dbState.tasks.filter(t => t.completed).length > 0 ? (
                          <div className="space-y-2">
                            {dbState.tasks.filter(t => t.completed).map((task) => (
                              <div key={task.id} className={`${cardBg} p-3 rounded-xl border ${borderCol} text-[9.5px] space-y-1.5 shadow-sm`}>
                                <div className="flex flex-col">
                                  <span className="text-[7.5px] font-bold text-[#5F6368] dark:text-slate-400 uppercase tracking-wider">Subject</span>
                                  <span className={`font-black ${normalText} text-[10px] leading-tight`}>{task.title}</span>
                                </div>
                                <div className="flex flex-col border-t border-gray-100 dark:border-slate-800/80 pt-1.5 mt-0.5">
                                  <span className="text-[7.5px] font-bold text-[#5F6368] dark:text-slate-400 uppercase tracking-wider">Category</span>
                                  <span className={`font-semibold text-gray-700 dark:text-slate-300 text-[9.5px]`}>{task.category}</span>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className={`${cardBg} p-3 rounded-xl border ${borderCol} text-center text-[9px] italic shadow-sm text-[#5F6368] dark:text-slate-400`}>
                            No completed tasks in history yet.
                          </div>
                        )}
                      </div>

                    </div>

                    <button
                      type="button"
                      onClick={() => setShowHistoryModal(false)}
                      className="w-full bg-[#1A73E8] hover:bg-[#1665C1] text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-md cursor-pointer mt-1"
                    >
                      Close History
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Home gesture bar */}
        <div className="absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 bg-slate-700 rounded-full z-50" />
      </div>

      {/* Interactive Quick Presets Panel underneath the phone */}
      <div className="w-[340px] mt-4 bg-white p-5 rounded-[24px] border border-[#E0E0E0] shadow-sm">
        <h4 className="text-[10px] font-bold text-[#5F6368] uppercase tracking-wider mb-2 flex items-center gap-1">
          <Info className="w-3.5 h-3.5 text-[#1A73E8]" /> PM Scenario Simulation Chips
        </h4>
        <p className="text-[9px] text-[#9AA0A6] leading-normal mb-3">
          Click any preset below to instantly simulate speech transcription being fed into the **Voice Understanding Gemini pipeline**!
        </p>
        <div className="flex flex-col gap-1.5">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                if (!isOnboarded) {
                  // Direct bypass or allow demo
                  setIsOnboarded(true);
                }
                onProcessVoice(preset.text);
              }}
              disabled={processingVoice || isListening}
              className="text-left text-[10px] bg-[#F8F9FA] hover:bg-[#E8F0FE] border border-[#E0E0E0] hover:border-[#1A73E8]/30 text-[#3C4043] hover:text-[#1A73E8] px-3 py-2.5 rounded-xl transition-all leading-normal disabled:opacity-50 font-medium"
            >
              <strong className="text-[#1A73E8] block mb-0.5">{preset.label}</strong>
              "{preset.text}"
            </button>
          ))}
          <button
            onClick={handleResetSimulator}
            disabled={processingVoice || isListening}
            className="mt-1 text-center text-[10px] bg-[#F1F3F4] hover:bg-[#E8F0FE] text-[#1A73E8] hover:text-[#1665C1] font-bold py-2 rounded-xl transition-all border border-transparent hover:border-[#1A73E8]/20"
          >
            Reset Simulator Database State
          </button>
        </div>
      </div>
    </div>
  );
}
