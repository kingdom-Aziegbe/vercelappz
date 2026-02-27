"use client";

import { useState, useRef } from "react";
import { UploadCloud, ArrowRight, FileText, Loader2, RefreshCw, Download, GitCompare, Code, Home as HomeIcon } from "lucide-react";
import { FaAws } from "react-icons/fa";
import { VscAzure } from "react-icons/vsc";
import { SiGooglecloud } from "react-icons/si";
import Editor, { DiffEditor } from "@monaco-editor/react";

const providers = [
  { id: "aws", name: "AWS", icon: FaAws },
  { id: "azure", name: "Azure", icon: VscAzure },
  { id: "gcp", name: "Google Cloud", icon: SiGooglecloud },
];

export default function Home() {
  const [sourceProvider, setSourceProvider] = useState("aws");
  const [targetProvider, setTargetProvider] = useState("azure");
  const [file, setFile] = useState<File | null>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [isConverting, setIsConverting] = useState(false);
  const [convertedData, setConvertedData] = useState<string | null>(null);
  const [originalContent, setOriginalContent] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"converted" | "diff">("converted");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setConvertedData(null);
      setOriginalContent(null);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsHovering(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      setFile(droppedFile);
      setConvertedData(null);
      setOriginalContent(null);
    }
  };

  const onDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsHovering(true);
  };

  const onDragLeave = () => {
    setIsHovering(false);
  };

  const handleConvert = async () => {
    if (!file) return;

    setIsConverting(true);
    setConvertedData(null);
    setViewMode("converted");

    try {
      const textContent = await file.text();
      setOriginalContent(textContent);

      const response = await fetch('/api/convert', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceProvider,
          targetProvider,
          content: textContent,
        }),
      });

      if (!response.ok) {
        throw new Error("Conversion failed");
      }

      const data = await response.json();

      setTimeout(() => {
        setConvertedData(data.result);
        setIsConverting(false);
      }, 600);

    } catch (error) {
      console.error(error);
      setIsConverting(false);
      alert("Something went wrong during conversion.");
    }
  };

  const resetConversion = () => {
    setFile(null);
    setConvertedData(null);
    setOriginalContent(null);
    setViewMode("converted");
  };

  const handleDownload = () => {
    if (!convertedData || !file) return;
    const baseName = file.name.replace(/\.tf$/, "");
    const newName = `${baseName}-${targetProvider}.tf`;
    const blob = new Blob([convertedData], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = newName;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex relative min-h-screen flex-col items-center p-6 bg-[#0f1117] transition-all duration-500 overflow-x-hidden font-sans">


      <div className={`z-10 w-full max-w-5xl flex flex-col items-center transition-all duration-700 ${convertedData ? 'mt-4' : 'mt-8 md:mt-14'}`}>

        {/* Header Section */}
        <div className={`flex flex-col items-center justify-center transition-all duration-700 ${convertedData ? 'scale-75 origin-top mb-0' : 'mb-12'}`}>
          <button
            onClick={convertedData ? resetConversion : undefined}
            className={`text-4xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400 text-center drop-shadow-lg mb-4 ${convertedData ? 'cursor-pointer hover:opacity-80 transition-opacity' : 'cursor-default'
              }`}
          >
            TerraCon
          </button>
          <p className="text-lg md:text-xl text-zinc-400 text-center max-w-2xl">
            Convert Terraform configurations across cloud providers.
          </p>
        </div>

        {/* Setup Card (Providers and Upload) */}
        {!convertedData && (
          <div className="w-full bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 rounded-3xl p-8 shadow-2xl space-y-10 animate-in fade-in slide-in-from-bottom-8 duration-700">

            {/* Top Section: Providers Setup */}
            <div className="flex flex-col md:flex-row items-center justify-center gap-6">

              {/* Source Provider */}
              <div className="flex-1 w-full flex flex-col gap-3">
                <label className="text-sm font-semibold text-zinc-400 uppercase tracking-widest">Source Provider</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {providers.map((p) => (
                    <button
                      key={`source-${p.id}`}
                      onClick={() => setSourceProvider(p.id)}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all duration-300 ${sourceProvider === p.id
                        ? "bg-blue-500/10 border-blue-500/50 text-blue-400"
                        : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800"
                        }`}
                    >
                      <p.icon size={18} />
                      <span className="font-medium text-sm">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="hidden md:flex items-center justify-center pt-8 text-zinc-600">
                <ArrowRight size={32} />
              </div>

              {/* Target Provider */}
              <div className="flex-1 w-full flex flex-col gap-3">
                <label className="text-sm font-semibold text-zinc-400 uppercase tracking-widest text-right">Target Provider</label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {providers.map((p) => (
                    <button
                      key={`target-${p.id}`}
                      onClick={() => setTargetProvider(p.id)}
                      disabled={sourceProvider === p.id}
                      className={`flex items-center justify-center gap-2 py-3 px-4 rounded-xl border transition-all duration-300 ${targetProvider === p.id
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400"
                        : sourceProvider === p.id
                          ? "opacity-30 cursor-not-allowed bg-zinc-950 border-zinc-900 text-zinc-600"
                          : "bg-zinc-950/50 border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800"
                        }`}
                    >
                      <p.icon size={18} />
                      <span className="font-medium text-sm">{p.name}</span>
                    </button>
                  ))}
                </div>
              </div>

            </div>

            <hr className="border-zinc-800/80" />

            {/* Bottom Section: File Upload */}
            <div className="flex flex-col gap-4">
              <h3 className="text-lg font-semibold text-zinc-200">Upload Script</h3>

              <input
                type="file"
                accept=".tf"
                className="hidden"
                ref={fileInputRef}
                onChange={handleFileChange}
              />

              <div
                onClick={() => fileInputRef.current?.click()}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={`relative group flex flex-col items-center justify-center py-16 px-6 rounded-2xl border-2 border-dashed transition-all duration-300 cursor-pointer overflow-hidden ${isHovering
                  ? "border-emerald-500/50 bg-emerald-500/5"
                  : file
                    ? "border-blue-500/30 bg-blue-500/5"
                    : "border-zinc-700 bg-zinc-950/50 hover:border-zinc-500 hover:bg-zinc-900"
                  }`}
              >
                <div className="flex flex-col items-center justify-center text-center z-10">
                  {file ? (
                    <>
                      <div className="w-16 h-16 mb-4 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 shadow-[0_0_30px_rgba(59,130,246,0.2)]">
                        <FileText size={32} />
                      </div>
                      <p className="text-zinc-200 font-medium text-lg mb-1">{file.name}</p>
                      <p className="text-zinc-500 text-sm">{(file.size / 1024).toFixed(2)} KB</p>
                      <p className="text-blue-400 text-sm mt-4 opacity-0 group-hover:opacity-100 transition-opacity">Click to choose a different file</p>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 mb-4 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-400 group-hover:scale-110 group-hover:text-zinc-200 transition-all duration-300">
                        <UploadCloud size={32} />
                      </div>
                      <p className="text-zinc-200 font-medium text-lg mb-1">Click to upload or drag & drop</p>
                      <p className="text-zinc-500 text-sm">Valid Terraform configurations (.tf)</p>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Action Button */}
            <div className="flex justify-center pt-2">
              <button
                onClick={handleConvert}
                disabled={!file || sourceProvider === targetProvider || isConverting}
                className={`flex items-center justify-center gap-2 w-full md:w-auto px-10 py-4 rounded-xl font-bold text-lg shadow-xl tracking-wide transition-all duration-300 ${(!file || sourceProvider === targetProvider || isConverting)
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                  : "bg-gradient-to-r from-blue-600 to-emerald-600 text-white hover:from-blue-500 hover:to-emerald-500 hover:scale-105 active:scale-95 hover:shadow-[0_0_40px_rgba(52,211,153,0.3)]"
                  }`}
              >
                {isConverting ? (
                  <><Loader2 className="animate-spin" /> Converting...</>
                ) : sourceProvider === targetProvider ? (
                  "Select a different target"
                ) : !file ? (
                  "Upload file to continue"
                ) : (
                  `Convert to ${providers.find(p => p.id === targetProvider)?.name}`
                )}
              </button>
            </div>

          </div>
        )}

        {/* Results View */}
        {convertedData && (
          <div className="w-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-8 duration-700 mt-2">

            <div className="flex justify-between items-center bg-zinc-900/50 backdrop-blur-xl border border-zinc-800 px-6 py-4 rounded-2xl">
              {/* Left: file info */}
              <div className="flex items-center gap-4 text-zinc-300">
                <span className="font-semibold text-zinc-100">{file?.name}</span>
                <ArrowRight size={16} className="text-zinc-600" />
                <span className="text-emerald-400 font-medium capitalize">{targetProvider} Format</span>
              </div>

              {/* Right: actions */}
              <div className="flex items-center gap-3">
                {/* View mode tabs */}
                <div className="flex bg-zinc-800 rounded-lg p-1 gap-1">
                  <button
                    onClick={() => setViewMode("converted")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${viewMode === "converted"
                      ? "bg-zinc-600 text-white shadow"
                      : "text-zinc-400 hover:text-zinc-200"
                      }`}
                  >
                    <Code size={14} /> Converted
                  </button>
                  <button
                    onClick={() => setViewMode("diff")}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-all duration-200 ${viewMode === "diff"
                      ? "bg-zinc-600 text-white shadow"
                      : "text-zinc-400 hover:text-zinc-200"
                      }`}
                  >
                    <GitCompare size={14} /> Compare
                  </button>
                </div>

                {/* Download button */}
                <button
                  onClick={handleDownload}
                  className="flex items-center gap-2 text-sm text-emerald-400 hover:text-emerald-300 transition-colors bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 hover:border-emerald-500/40 px-4 py-2 rounded-lg font-medium"
                >
                  <Download size={16} /> Download .tf
                </button>

                {/* New Conversion */}
                <button
                  onClick={resetConversion}
                  className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg"
                >
                  <RefreshCw size={16} /> New Conversion
                </button>

                {/* Home */}
                <button
                  onClick={resetConversion}
                  className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors bg-zinc-800 hover:bg-zinc-700 px-4 py-2 rounded-lg border border-zinc-700 hover:border-zinc-500"
                  title="Go to Home"
                >
                  <HomeIcon size={16} /> Home
                </button>
              </div>
            </div>

            <div className="w-full h-[600px] rounded-2xl overflow-hidden border border-zinc-800 shadow-2xl relative">
              {viewMode === "converted" ? (
                <Editor
                  height="100%"
                  language="hcl"
                  theme="vs-dark"
                  value={convertedData ?? ""}
                  options={{
                    readOnly: true,
                    minimap: { enabled: false },
                    fontSize: 14,
                    fontFamily: 'Consolas, "Courier New", monospace',
                    padding: { top: 24, bottom: 24 },
                    scrollBeyondLastLine: false,
                    smoothScrolling: true,
                    renderLineHighlight: "all",
                  }}
                />
              ) : (
                <>
                  {/* Diff view labels */}
                  <div className="absolute top-0 left-0 right-0 z-20 flex text-xs font-semibold pointer-events-none">
                    <div className="flex-1 px-4 py-2 bg-zinc-800/90 text-blue-400 border-r border-zinc-700">
                      Original ({sourceProvider.toUpperCase()}) — {file?.name}
                    </div>
                    <div className="flex-1 px-4 py-2 bg-zinc-800/90 text-emerald-400">
                      Converted ({targetProvider.toUpperCase()}) — {file?.name.replace(/\.tf$/, "")}-{targetProvider}.tf
                    </div>
                  </div>
                  <DiffEditor
                    height="100%"
                    language="hcl"
                    theme="vs-dark"
                    original={originalContent ?? ""}
                    modified={convertedData ?? ""}
                    options={{
                      readOnly: true,
                      minimap: { enabled: false },
                      fontSize: 14,
                      fontFamily: 'Consolas, "Courier New", monospace',
                      padding: { top: 36, bottom: 24 },
                      scrollBeyondLastLine: false,
                      smoothScrolling: true,
                      renderSideBySide: true,
                      renderOverviewRuler: false,
                    }}
                  />
                </>
              )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
