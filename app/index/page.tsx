"use client";

import { useState, useEffect, useCallback } from "react";
import { Sparkles, FileText, LogOut, User as UserIcon, Clock, ChevronRight } from "lucide-react";
import { useUser, useClerk } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import PDFUploader from "@/components/PDFUploader";
import SummaryDisplay from "@/components/SummaryDisplay";
import UserProfile from "@/components/UserProfile";
import { Button } from "@/components/ui/button";

const Index = () => {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const router = useRouter();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [summary, setSummary] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  
  const [history, setHistory] = useState<any[]>([]);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const fetchHistory = useCallback(async (clerkId: string) => {
    setIsLoadingHistory(true);
    try {
      const res = await fetch(`/api/history?clerkId=${clerkId}`);
      if (res.ok) {
        const data = await res.json();
        setHistory(data.history || []);
      }
    } catch (error) {
      console.error("Failed to fetch history:", error);
    } finally {
      setIsLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    if (user?.id) {
      fetchHistory(user.id);
    }
  }, [user?.id, fetchHistory]);

  const handleSignOut = async () => {
    await signOut();
    router.push("/sign-in");
  };

  const handleSummarize = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    setSummary("");

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      if (user?.id) {
        formData.append("clerkId", user.id);
      }

      const res = await fetch("/api/summarize", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to generate summary");

      const data = await res.json();
      setSummary(data.summary);
      if (user?.id) {
        fetchHistory(user.id);
      }
    } catch (error) {
      setSummary("Error processing PDF. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isLoaded) return <div className="bg-[#0f172a] min-h-screen text-white flex items-center justify-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200 selection:bg-blue-500/30">
      {/* Header */}
      <header className="border-b border-slate-800 bg-[#0f172a]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/20">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">
                PDF Summarizer
              </h1>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden md:flex flex-col items-end">
                <p className="text-sm font-semibold text-white">{user?.firstName}</p>
                <p className="text-[10px] text-slate-400">{user?.primaryEmailAddress?.emailAddress}</p>
              </div>
              <img src={user?.imageUrl} className="w-9 h-9 rounded-full border border-slate-700 shadow-inner" />

              <Button variant="ghost" size="sm" onClick={() => setShowProfile(!showProfile)} className="text-slate-300 hover:bg-slate-800">
                Profile
              </Button>
              <Button variant="ghost" size="sm" onClick={handleSignOut} className="text-rose-400 hover:bg-rose-500/10">
                <LogOut className="w-4 h-4 mr-2" />
                Exit
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-16 max-w-3xl">
        {showProfile && (
          <div className="mb-10 p-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl animate-in zoom-in-95 duration-200">
            <UserProfile />
          </div>
        )}

        <div className="text-center mb-16 space-y-4">
          <h2 className="text-5xl font-black tracking-tight text-white">
            HEY {user?.firstName?.toUpperCase()}👋
          </h2>
          <p className="text-2xl font-medium text-slate-400">
            Summarize PDFs <span className="text-blue-500">Instantly</span>
          </p>
          <p className="text-slate-500 max-w-md mx-auto">
            Our Gemini-powered AI extracts key insights from your documents in seconds.
          </p>
        </div>

        <div className="space-y-8">

          <div className="bg-slate-900/50 border-2 border-dashed border-slate-700 p-8 rounded-3xl hover:border-blue-500/50 transition-colors">
            <PDFUploader selectedFile={selectedFile} onFileSelect={setSelectedFile} />
          </div>

          {selectedFile && (
            <div className="flex justify-center">
              <Button
                size="lg"
                onClick={handleSummarize}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-500 text-white px-10 py-7 rounded-2xl shadow-xl shadow-blue-600/20 transform transition hover:scale-105 active:scale-95 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-3"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-3 fill-current" />
                    Generate Summary
                  </>
                )}
              </Button>
            </div>
          )}
        </div>


        <div className="mt-16 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/30">
          <SummaryDisplay summary={summary} isLoading={isLoading} />
        </div>

        {/* History Section */}
        {history.length > 0 && (
          <div className="mt-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <h3 className="text-xl font-semibold mb-6 text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-500" />
              Recent Summaries
            </h3>
            <div className="grid gap-4">
              {history.map((item) => (
                <div key={item._id} className="p-5 rounded-2xl bg-slate-900/50 border border-slate-800 hover:border-slate-700 transition-colors">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center shrink-0">
                        <FileText className="w-4 h-4 text-blue-400" />
                      </div>
                      <h4 className="font-medium text-slate-200 truncate">{item.fileName}</h4>
                    </div>
                    <span className="text-xs text-slate-500 shrink-0">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-slate-400 line-clamp-2">
                    {item.summaryText.substring(0, 150)}...
                  </p>
                  <Button 
                    variant="link" 
                    className="mt-2 text-blue-400 hover:text-blue-300 text-sm font-medium px-0 h-auto"
                    onClick={() => {
                      setSummary(item.summaryText);
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                  >
                    Load Summary <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <footer className="py-10 text-center border-t border-slate-900">
        <p className="text-slate-600 text-sm">Satwick Mukherjee | AI Summarizer 2026</p>
      </footer>
    </div>
  );
};

export default Index;