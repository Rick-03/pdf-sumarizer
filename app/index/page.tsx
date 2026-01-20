"use client";

import { useState } from "react";
import { Sparkles, FileText, LogOut, User as UserIcon } from "lucide-react";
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

      const res = await fetch("/api/summarize", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to generate summary");

      const data = await res.json();
      setSummary(data.summary);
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
          {/* Custom Dark Uploader container */}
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

        {/* Dark Summary Display */}
        <div className="mt-16 rounded-3xl overflow-hidden border border-slate-800 bg-slate-900/30">
          <SummaryDisplay summary={summary} isLoading={isLoading} />
        </div>
      </main>

      <footer className="py-10 text-center border-t border-slate-900">
        <p className="text-slate-600 text-sm">Satwick Mukherjee | AI Summarizer 2026</p>
      </footer>
    </div>
  );
};

export default Index;