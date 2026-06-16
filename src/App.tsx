import React, { useState, useMemo, useEffect } from "react";
import {
  PRESET_SHAPES,
  FLOWER_COLORS,
  PresetShape,
  TranslationStep,
} from "./data";
import { CartesianGrid } from "./components/CartesianGrid";
import { generateGeoConnectDocx, drawFullA4WorksheetCanvas } from "./utils/docxGenerator";
import {
  Sparkles,
  Download,
  Printer,
  ChevronRight,
  Info,
  CheckCircle,
  AlertCircle,
  RotateCcw,
  Plus,
  Compass,
  Check,
  Eye,
  FileSpreadsheet,
  ListOrdered
} from "lucide-react";

const getPresetEmoji = (id: string): string => {
  switch (id) {
    case "segitiga": return "🔺";
    case "persegi": return "🔲";
    case "persegi_panjang": return "⬜";
    case "jajar_genjang": return "▰";
    case "trapesium": return "⏃";
    case "layang_layang": return "🪁";
    case "belah_ketupat": return "💎";
    case "pentagon": return "⬠";
    case "hexagon": return "⬢";
    case "panah_dasar": return "➡️";
    case "robot": return "🤖";
    case "ikan": return "🐟";
    case "kucing": return "🐱";
    case "bunga": return "🌸";
    case "pohon": return "🌳";
    case "kapal": return "⛵";
    case "bintang": return "⭐";
    case "mahkota": return "👑";
    case "kunci": return "🔑";
    case "kupu_kupu": return "🦋";
    case "roket": return "🚀";
    case "mobil": return "🚗";
    case "pesawat": return "✈️";
    case "dinosaurus": return "🦖";
    case "gajah": return "🐘";
    case "burung": return "🦅";
    case "cupcake": return "🧁";
    case "siput": return "🐌";
    case "pedang": return "⚔️";
    case "jam_pasir": return "⏳";
    default: return "📐";
  }
};

export default function App() {
  // Preset shape selection (Default to SEGITIGA)
  const [selectedPresetId, setSelectedPresetId] = useState<string>("segitiga");

  // Level selected state: 1, 2, 3 or "custom"
  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3 | "custom">(1);

  // Custom Input Mode: "titik" (absolute coordinates) or "translasi" (initial point + translation vectors)
  const [customInputMode, setCustomInputMode] = useState<"titik" | "translasi">("translasi");

  // Custom pergeseran vectors text state
  const [customVectorsText, setCustomVectorsText] = useState<string>(
    `[2, 2]\n[3, 0]\n[1, -2]\n[-2, -3]\n[-4, 1]\n[0, 2]`
  );

  // Custom Shape Title state
  const [shapeTitle, setShapeTitle] = useState<string>("SEGITIGA");

  // Initial shape coordinates
  const [initialPoint, setInitialPoint] = useState<[number, number]>([0, 4]);

  // Serialized coords string representation for text-box input
  const [coordsText, setCoordsText] = useState<string>(
    `(0, 4)\n(3, -2)\n(-3, -2)\n(0, 4)`
  );

  // Target Translations Number
  const [numTranslasi, setNumTranslasi] = useState<number>(6);

  // Mode View: true = Teacher Key (shows full answer overlay), false = Student Worksheet (shows blank, print layout)
  const [isTeacherView, setIsTeacherView] = useState<boolean>(true);

  // AI custom prompt drawer state
  const [aiPrompt, setAiPrompt] = useState<string>("");
  const [isAiLoading, setIsAiLoading] = useState<boolean>(false);
  const [aiError, setAiError] = useState<string | null>(null);

  // Highlight index for reactive point hover
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);

  // Form input validation log
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Parse custom vectors
  const parsedCustomVectors = useMemo(() => {
    const text = customVectorsText.trim();
    if (!text) return [];

    // Extract coordinate pairs e.g. [1, 2], (-3, 1), 2,-3
    const regex = /[-+]?\d+\s*,\s*[-+]?\d+/g;
    const matches = text.match(regex);
    if (matches) {
      return matches.map((m) => {
        const parts = m.split(",");
        return [parseInt(parts[0].trim(), 10), parseInt(parts[1].trim(), 10)] as [number, number];
      });
    }

    return [];
  }, [customVectorsText]);

  // Parse raw text or JSON input into real arrays of coordinates
  const parsedCoordinates = useMemo(() => {
    const text = coordsText.trim();
    if (!text) return [];

    // Try parsing as JSON array
    try {
      if (text.startsWith("[")) {
        const parsed = JSON.parse(text);
        if (Array.isArray(parsed)) {
          const clean = parsed
            .map((item) => {
              if (Array.isArray(item) && item.length >= 2) {
                return [Number(item[0]), Number(item[1])] as [number, number];
              }
              return null;
            })
            .filter((item): item is [number, number] => item !== null);
          if (clean.length > 0) return clean;
        }
      }
    } catch (e) {
      // Graceful fallback to regex parsing
    }

    // RegEx parsing: extract coordinate pairs e.g. (2, 7) or [2, 7] or 2, 7
    const regex = /[-+]?\d+\s*,\s*[-+]?\d+/g;
    const matches = text.match(regex);
    if (matches) {
      return matches.map((m) => {
        const parts = m.split(",");
        return [parseInt(parts[0].trim(), 10), parseInt(parts[1].trim(), 10)] as [number, number];
      });
    }

    // Fallback parsing: consecutive coordinates
    const numRegex = /[-+]?\d+/g;
    const nums = text.match(numRegex);
    if (nums && nums.length >= 2) {
      const parsedList: [number, number][] = [];
      for (let i = 0; i < nums.length; i += 2) {
        if (nums[i + 1] !== undefined) {
          parsedList.push([parseInt(nums[i], 10), parseInt(nums[i + 1], 10)]);
        }
      }
      return parsedList;
    }

    return [];
  }, [coordsText]);

  // Sync selectedPresetId and level bi-directionally
  useEffect(() => {
    if (selectedPresetId === "custom") {
      setSelectedLevel("custom");
    } else {
      const preset = PRESET_SHAPES.find((s) => s.id === selectedPresetId);
      if (preset) {
        setSelectedLevel(preset.level);
      }
    }
  }, [selectedPresetId]);

  // Sync state when Preset changes
  useEffect(() => {
    if (selectedPresetId !== "custom") {
      const preset = PRESET_SHAPES.find((s) => s.id === selectedPresetId);
      if (preset) {
        setShapeTitle(preset.name);
        setInitialPoint(preset.initialPoint);
        // Format beautifully for display
        const listString = preset.coordinates
          .map((coord) => `(${coord[0]}, ${coord[1]})`)
          .join("\n");
        setCoordsText(listString);
      }
    }
  }, [selectedPresetId]);

  // Auto-compile custom translation vectors into coordinates
  useEffect(() => {
    if (selectedLevel === "custom" && customInputMode === "translasi") {
      const coords: [number, number][] = [[initialPoint[0], initialPoint[1]]];
      let current = [initialPoint[0], initialPoint[1]];
      for (const vec of parsedCustomVectors) {
        current = [current[0] + vec[0], current[1] + vec[1]];
        coords.push([current[0], current[1]]);
      }
      const formattedText = coords.map((c) => `(${c[0]}, ${c[1]})`).join("\n");
      setCoordsText(formattedText);
      if (parsedCustomVectors.length > 0) {
        setNumTranslasi(parsedCustomVectors.length);
      }
    }
  }, [selectedLevel, customInputMode, initialPoint, parsedCustomVectors]);

  // Validation updates
  useEffect(() => {
    const errors: string[] = [];
    if (parsedCoordinates.length < 2) {
      errors.push("Titik koordinat harus minimal terdiri dari 2 titik.");
    }

    // Check bounds: coordinate grid should fit in range [-10, 10]
    const outOfBounds = parsedCoordinates.some(
      (pt) => pt[0] < -10 || pt[0] > 10 || pt[1] < -10 || pt[1] > 10
    );
    if (outOfBounds) {
      errors.push("Rekomendasi: Semua koordinat berada di rentang -10 sampai +10.");
    }

    // Check closed loop
    if (parsedCoordinates.length >= 2) {
      const first = parsedCoordinates[0];
      const last = parsedCoordinates[parsedCoordinates.length - 1];
      const isClosed = first[0] === last[0] && first[1] === last[1];
      if (!isClosed) {
        errors.push("Masukan info: Untuk membentuk bidang tertutup, pastikan koordinat akhir sama dengan koordinat awal.");
      }
    }

    setValidationErrors(errors);
  }, [parsedCoordinates]);

  // Calculate dynamic translations
  const calculatedSteps = useMemo(() => {
    const steps: TranslationStep[] = [];
    const len = parsedCoordinates.length;

    if (len < 2) return [];

    for (let i = 0; i < numTranslasi; i++) {
      let fromPt: [number, number];
      let toPt: [number, number];
      let vector: [number, number];

      const isRealTransition = i < len - 1;

      if (isRealTransition) {
        fromPt = parsedCoordinates[i];
        toPt = parsedCoordinates[i + 1];
        vector = [toPt[0] - fromPt[0], toPt[1] - fromPt[1]];
      } else {
        // Tn(0,0) padding as requested: "isi otomatis dengan Tn(0,0) hingga sesuai input"
        const lastPt = parsedCoordinates[len - 1] || initialPoint;
        fromPt = lastPt;
        toPt = lastPt;
        vector = [0, 0];
      }

      const colorObj = FLOWER_COLORS[i % FLOWER_COLORS.length];

      steps.push({
        index: i + 1,
        from: fromPt,
        to: toPt,
        vector,
        label: `T${i + 1}`,
        color: colorObj.name,
        hexColor: colorObj.hex,
      });
    }

    return steps;
  }, [parsedCoordinates, numTranslasi, initialPoint]);

  // Gemini AI Point Generator Handler
  const handleGenerateShapeWithAi = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!aiPrompt.trim()) return;

    setIsAiLoading(true);
    setAiError(null);

    try {
      const response = await fetch("/api/gemini/generate-shape", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Gagal menghubungi AI");
      }

      const data = await response.json();

      if (data.shapeTitle && data.coordinates) {
        // Update selection to custom indicator
        setSelectedPresetId("custom");
        setShapeTitle(data.shapeTitle.toUpperCase());
        if (data.initialPoint) {
          setInitialPoint([data.initialPoint[0], data.initialPoint[1]]);
        } else if (data.coordinates.length > 0) {
          setInitialPoint([data.coordinates[0][0], data.coordinates[0][1]]);
        }

        // Format beautifully
        const listString = data.coordinates
          .map((coord: any) => `(${coord[0]}, ${coord[1]})`)
          .join("\n");
        setCoordsText(listString);
        setAiPrompt("");
      } else {
        throw new Error("Struktur koordinat yang diterima dari AI tidak lengkap.");
      }
    } catch (err: any) {
      console.error(err);
      setAiError(err.message || "Terjadi galat saat memproses koordinat AI.");
    } finally {
      setIsAiLoading(false);
    }
  };

  // Print Preview Validation Modal states
  const [isValidationModalOpen, setIsValidationModalOpen] = useState(false);
  const [validationImageSrc1, setValidationImageSrc1] = useState<string>("");
  const [validationImageSrc2, setValidationImageSrc2] = useState<string>("");

  // Trigger A4 Canvas Sheet generation and open validation comparison modal
  const triggerValidationModal = () => {
    if (parsedCoordinates.length < 2) {
      alert("Mohon masukkan minimal 2 titik koordinat terlebih dahulu.");
      return;
    }

    try {
      const shapePayload = {
        name: shapeTitle.toUpperCase(),
        title: `GAMBAR ${shapeTitle.toUpperCase()}`,
        initialPoint,
        coordinates: parsedCoordinates,
      };

      const [imgSrc1, imgSrc2] = drawFullA4WorksheetCanvas(shapePayload, calculatedSteps, numTranslasi, isTeacherView);
      setValidationImageSrc1(imgSrc1);
      setValidationImageSrc2(imgSrc2);
      setIsValidationModalOpen(true);
    } catch (err) {
      console.error("Gagal merender lembar kerja:", err);
      alert("Gagal merender lembar kerja. Mohon periksa konsol pengembang.");
    }
  };

  // Browser download of compiled Microsoft Word docx file after verification
  const handleDownloadDocxDirectly = async () => {
    if (parsedCoordinates.length < 2) return;

    try {
      const shapePayload = {
        name: shapeTitle.toUpperCase(),
        title: `GAMBAR ${shapeTitle.toUpperCase()}`,
        initialPoint,
        coordinates: parsedCoordinates,
      };

      const blob = await generateGeoConnectDocx(shapePayload, calculatedSteps, numTranslasi, isTeacherView);

      // Create browser link to initiate save file prompt
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `Worksheet_GeoConnect_${shapeTitle.replace(/\s+/g, "_")}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      setIsValidationModalOpen(false);
    } catch (err) {
      console.error("Gagal mendownload Word document:", err);
      alert("Gagal membuat dokumen Word. Mohon periksa konsol pengembang.");
    }
  };

  // Browser print triggering
  const handlePrint = () => {
    // Quick validation
    if (parsedCoordinates.length < 2) {
      alert("Mohon masukkan minimal 2 titik koordinat terlebih dahulu.");
      return;
    }
    window.print();
  };

  // Format preset text display nicely
  const pointsCount = parsedCoordinates.length;

  return (
    <div className="min-h-screen bg-[#FAF9F5] pb-12 transition-colors duration-100 flex flex-col font-sans">
      {/* 1. Header Navigation Bar (Hides in Print) */}
      <nav className="no-print bg-white/70 backdrop-blur-md border-b-4 border-purple-100 py-3.5 px-6 sticky top-0 z-50 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-purple-100 border-2 border-purple-400 flex items-center justify-center shadow-sm">
            <Compass className="w-6 h-6 text-purple-600 animate-spin-slow" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold font-display text-purple-700 tracking-tight flex items-center gap-2">
              Worksheet GeoConnect
              <span className="text-xs bg-purple-100 text-purple-700 font-extrabold px-2.5 py-0.5 rounded-full border border-purple-200">
                v2.0
              </span>
            </h1>
            <p className="text-xs text-gray-500 font-medium">
              Generator LKPD Translasi Kartesius Otomatis & Cute Word (.docx)
            </p>
          </div>
        </div>

        {/* Floating print and download triggers */}
        <div className="flex items-center gap-2">
          <button
            onClick={handlePrint}
            className="kawaii-button bg-rose-500 hover:bg-rose-600 active:bg-rose-700 text-white font-semibold text-sm px-4.5 py-2.5 shadow-md flex items-center gap-2 cursor-pointer transition-all"
          >
            <Printer className="w-4 h-4" />
            Cetak LKPD (PDF)
          </button>
          <button
            onClick={triggerValidationModal}
            className="kawaii-button bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-semibold text-sm px-4.5 py-2.5 shadow-md flex items-center gap-2 cursor-pointer transition-all"
          >
            <Download className="w-4 h-4" />
            Unduh Word (.docx)
          </button>
        </div>
      </nav>

      {/* 2. Main Content Playground wrapper */}
      <div className="no-print max-w-7xl mx-auto px-4 sm:px-6 w-full pt-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* LEFT COLUMN: Input Configuration Dashboard (Hides in Print) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Card 1: Preset Shapes Picker */}
          <div className="kawaii-card p-6 bg-white">
            <h2 className="text-lg font-bold font-display text-purple-700 mb-4 flex items-center gap-2">
              <span className="text-xl">🎨</span> Pilihlah Bentuk Gambar
            </h2>
            
            {/* Level Selection Tabs */}
            <div className="flex bg-slate-100 rounded-2xl p-1 mb-4 no-print">
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel(1);
                  const first = PRESET_SHAPES.find((s) => s.level === 1);
                  if (first) setSelectedPresetId(first.id);
                }}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  selectedLevel === 1
                    ? "bg-white text-purple-700 shadow-sm outline-none"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Level 1
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel(2);
                  const first = PRESET_SHAPES.find((s) => s.level === 2);
                  if (first) setSelectedPresetId(first.id);
                }}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  selectedLevel === 2
                    ? "bg-white text-purple-700 shadow-sm outline-none"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Level 2
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel(3);
                  const first = PRESET_SHAPES.find((s) => s.level === 3);
                  if (first) setSelectedPresetId(first.id);
                }}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  selectedLevel === 3
                    ? "bg-white text-purple-700 shadow-sm outline-none"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Level 3
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedLevel("custom");
                  setSelectedPresetId("custom");
                }}
                className={`flex-1 text-center py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  selectedLevel === "custom"
                    ? "bg-white text-purple-700 shadow-sm outline-none"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                Kustom 🛠️
              </button>
            </div>

            {/* Gallery responsive cards */}
            {selectedLevel !== "custom" ? (
              <div className="grid grid-cols-2 xs:grid-cols-5 gap-2 mb-4">
                {PRESET_SHAPES.filter((preset) => preset.level === selectedLevel).map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setSelectedPresetId(preset.id)}
                    className={`px-1 py-2.5 rounded-xl border-2 transition-all flex flex-col items-center justify-center text-center cursor-pointer ${
                      selectedPresetId === preset.id
                        ? "bg-purple-50 border-purple-500 text-purple-700 font-bold scale-[1.02] shadow-sm"
                        : "bg-gray-50/50 border-gray-100 hover:border-gray-300 text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-xl mb-1">
                      {getPresetEmoji(preset.id)}
                    </span>
                    <span className="text-[9px] font-extrabold uppercase tracking-tight leading-none text-center">
                      {preset.name}
                    </span>
                  </button>
                ))}
              </div>
            ) : (
              <div className="bg-purple-50/50 border-2 border-dashed border-purple-200 rounded-2xl p-4 text-center mb-4">
                <p className="text-xs text-purple-800 font-bold mb-1 flex items-center justify-center gap-1.5">
                  <span>🛠️</span> Mode Desain Kreatif Guru
                </p>
                <p className="text-[10px] text-gray-500 font-semibold leading-relaxed">
                  Gunakan panel input data di bawah ini untuk merancang bentuk geometri kustom. Anda bisa mengedit koordinat langsung atau menggunakan mode input titik awal dan rangkaian instruksi translasi.
                </p>
              </div>
            )}

            {/* Separator */}
            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-gray-100"></div>
              <span className="flex-shrink mx-3 text-xs text-gray-400 font-bold uppercase tracking-widest">
                Atau Buat Baru Dengan AI
              </span>
              <div className="flex-grow border-t border-gray-100"></div>
            </div>

            {/* AI Generator prompt block */}
            <form onSubmit={handleGenerateShapeWithAi} className="mt-2.5">
              <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                Tulis nama benda/bintang/logo yang diinginkan:
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Misal: Bintang Emas, Mahkota, Pedang, Hati..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="flex-1 bg-gray-50 border-2 border-gray-200 focus:border-purple-400 rounded-xl px-3.5 py-2 text-sm outline-none transition-all placeholder:text-gray-400 placeholder:font-medium font-semibold"
                />
                <button
                  type="submit"
                  disabled={isAiLoading || !aiPrompt.trim()}
                  className="kawaii-button bg-purple-600 hover:bg-purple-700 disabled:bg-purple-200 disabled:cursor-not-allowed text-white font-bold text-sm px-4 py-2 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isAiLoading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  ) : (
                    <Sparkles className="w-4 h-4" />
                  )}
                  Buat
                </button>
              </div>
              {aiError && (
                <p className="text-[11px] text-rose-500 font-bold mt-1.5 flex items-center gap-1 bg-rose-50 border border-rose-100 rounded-lg p-2">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
                  {aiError}
                </p>
              )}
            </form>
          </div>

          {/* Card 2: Interactive Coordinates Input Data Editor */}
          <div className="kawaii-card p-6 bg-white relative overflow-hidden">
            <h2 className="text-lg font-bold font-display text-purple-700 mb-4 flex items-center gap-2">
              <span className="text-xl">✒️</span> Pengaturan Data & Geometri
            </h2>

            {selectedLevel !== "custom" ? (
              <div className="flex flex-col gap-4">
                <div className="bg-slate-50 border-2 border-slate-100 rounded-2xl p-4">
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none">
                      Informasi Level {selectedLevel}
                    </span>
                    <span className="text-xs bg-purple-100 text-purple-700 font-extrabold px-3 py-1 rounded-full border border-purple-200">
                      Preset {shapeTitle}
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 mb-3">
                    <div className="bg-white border border-gray-100 rounded-xl p-3">
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Titik Awal</span>
                      <span className="text-sm font-extrabold text-slate-700">
                        [{initialPoint[0]}, {initialPoint[1]}]
                      </span>
                    </div>
                    <div className="bg-white border border-gray-100 rounded-xl p-3">
                      <span className="block text-[10px] font-bold text-gray-400 uppercase">Jumlah Titik</span>
                      <span className="text-sm font-extrabold text-slate-700">
                        {pointsCount} Titik
                      </span>
                    </div>
                  </div>
                  <div>
                    <span className="block text-[10px] font-bold text-gray-400 uppercase mb-1">Daftar Koordinat</span>
                    <div className="bg-white border border-gray-100 rounded-xl px-3 py-2 max-h-24 overflow-y-auto font-mono text-[11px] text-gray-500 leading-relaxed scrollbar-thin">
                      {parsedCoordinates.map((c, i) => (
                        <div key={i} className="flex justify-between hover:bg-slate-50 rounded px-2">
                          <span className="font-bold text-indigo-400">Titik {i+1}</span>
                          <span className="font-bold">({c[0]}, {c[1]})</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Info locked note */}
                <div className="bg-amber-50/75 border border-amber-200 rounded-2xl p-4 text-amber-800 text-xs flex items-start gap-2.5">
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold mb-0.5 text-amber-900">Preset Sedang Digunakan</p>
                    <p className="font-medium text-amber-800 leading-relaxed">
                      Pengaturan input ini dikunci karena Anda sedang memilih bentuk preset dari <strong>Level {selectedLevel}</strong>. Silakan klik opsi <strong>Kustom 🛠️</strong> di bagian atas pilihan bentuk gambar jika ingin bebas mengedit!
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              // Active Custom Level Dashboard
              <div>
                {/* Title editing */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                    Nama Bentuk Gambar Kustom
                  </label>
                  <input
                    type="text"
                    value={shapeTitle}
                    onChange={(e) => {
                      setShapeTitle(e.target.value.toUpperCase());
                    }}
                    className="w-full bg-gray-50 border-2 border-gray-100 focus:border-purple-300 rounded-xl px-3.5 py-2 text-sm font-bold placeholder:text-gray-400 outline-none transition-all"
                    placeholder="BENTUK KUSTOM"
                  />
                </div>

                {/* Toggle Input Mode */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">
                    Pilih Model Desain Input
                  </label>
                  <div className="grid grid-cols-2 gap-2 bg-slate-50 border border-slate-100 rounded-2xl p-1">
                    <button
                      type="button"
                      onClick={() => setCustomInputMode("titik")}
                      className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                        customInputMode === "titik"
                          ? "bg-white text-purple-700 shadow-sm"
                          : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      📍 Titik Koordinat
                    </button>
                    <button
                      type="button"
                      onClick={() => setCustomInputMode("translasi")}
                      className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                        customInputMode === "translasi"
                          ? "bg-white text-purple-700 shadow-sm"
                          : "text-gray-500 hover:text-gray-800"
                      }`}
                    >
                      🔄 Titik Awal + Translasi
                    </button>
                  </div>
                </div>

                {/* Starting coordinates (Shared between both modes) */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Titik X Awal
                    </label>
                    <input
                      type="number"
                      min="-10"
                      max="10"
                      value={initialPoint[0]}
                      onChange={(e) => {
                        setInitialPoint([parseInt(e.target.value, 10) || 0, initialPoint[1]]);
                      }}
                      className="w-full bg-gray-50 border-2 border-gray-100 focus:border-purple-300 rounded-xl px-3.5 py-2 text-sm font-bold text-center outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1">
                      Titik Y Awal
                    </label>
                    <input
                      type="number"
                      min="-10"
                      max="10"
                      value={initialPoint[1]}
                      onChange={(e) => {
                        setInitialPoint([initialPoint[0], parseInt(e.target.value, 10) || 0]);
                      }}
                      className="w-full bg-gray-50 border-2 border-gray-100 focus:border-purple-300 rounded-xl px-3.5 py-2 text-sm font-bold text-center outline-none"
                    />
                  </div>
                </div>

                {/* Conditional Inputs */}
                {customInputMode === "titik" ? (
                  /* Option A: Coords Textarea */
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-bold text-gray-500 uppercase">
                        Urutan Titik Gambar (Satu baris satu titik)
                      </label>
                      <span className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-bold">
                        {pointsCount} Titik
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      value={coordsText}
                      onChange={(e) => {
                        setCoordsText(e.target.value);
                      }}
                      className="w-full font-mono text-xs bg-slate-50 border-2 border-slate-100 focus:border-purple-300 focus:bg-white rounded-xl p-3 outline-none transition-all resize-y"
                      placeholder="(2,7)&#13;&#13;[3,8]&#13;&#13;4,8"
                    />
                    <p className="text-[10px] text-gray-400 font-medium mt-1 leading-relaxed">
                      *Mendukung format baris biasa <code className="bg-gray-100 text-gray-700 px-1 py-0.2 rounded font-semibold">(2,7)</code> atau JSON <code className="bg-gray-100 text-gray-700 px-1 py-0.2 rounded font-semibold">[[2,7],[3,8]]</code>.
                    </p>
                  </div>
                ) : (
                  /* Option B: Starting point + Rangkaian Translasi vectors */
                  <div className="mb-4">
                    <div className="flex justify-between items-center mb-1">
                      <label className="block text-xs font-bold text-slate-500 uppercase">
                        Rangkaian Instruksi Translasi (Pergeseran)
                      </label>
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full font-bold">
                        {parsedCustomVectors.length} Langkah
                      </span>
                    </div>
                    <textarea
                      rows={5}
                      value={customVectorsText}
                      onChange={(e) => {
                        setCustomVectorsText(e.target.value);
                      }}
                      className="w-full font-mono text-xs bg-emerald-50/40 border-2 border-emerald-100 focus:border-emerald-300 focus:bg-white rounded-xl p-3 outline-none transition-all resize-y"
                      placeholder="[2, 2]&#13;&#13;[3, 0]&#13;&#13;[1, -2]"
                    />
                    <p className="text-[10px] text-gray-400 font-medium mt-1 leading-relaxed">
                      *Tiap baris adalah pergeseran $[dx, dy]$. Misalnya: <code className="bg-gray-100 text-gray-700 px-1 py-0.2 rounded font-semibold">[2, 2]</code> menggeser objek ke kanan 2 satuan dan ke atas 2 satuan.
                    </p>
                  </div>
                )}

                {/* Slider for total translation clues */}
                <div className="mb-2">
                  <div className="flex justify-between items-center mb-1">
                    <label className="block text-xs font-bold text-gray-500 uppercase">
                      Jumlah Kotak Translasi (Maks. 30)
                    </label>
                    <span className="text-xs bg-purple-100 text-purple-700 font-extrabold px-2 py-0.5 rounded-full">
                      {numTranslasi} Kotak
                    </span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="30"
                    disabled={customInputMode === "translasi"}
                    value={numTranslasi}
                    onChange={(e) => setNumTranslasi(parseInt(e.target.value, 10))}
                    className={`w-full accent-purple-600 h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer ${
                      customInputMode === "translasi" ? "opacity-50 cursor-not-allowed" : ""
                    }`}
                  />
                  <p className="text-[10px] text-gray-400 font-medium leading-relaxed mt-1">
                    {customInputMode === "translasi" 
                      ? "*Jumlah kotak dikunci otomatis mengikuti jumlah langkah pergeseran translasi yang Anda masukkan di atas."
                      : "Sisa kotak translasi yang di luar koordinat otomatis diisi dengan Instruksi (0,0) yang tidak ditampilkan."
                    }
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Validation Feedback & diagnostics */}
          {validationErrors.length > 0 && (
            <div className="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4.5 text-amber-800 self-stretch">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-800 mb-2.5 flex items-center gap-1.5">
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
                Validasi & Catatan
              </h3>
              <ul className="text-xs font-semibold leading-relaxed flex flex-col gap-1.5">
                {validationErrors.map((err, i) => (
                  <li key={i} className="flex items-start gap-1">
                    <span className="text-amber-500 mr-0.5">•</span>
                    {err}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Interactive Live Grid & Sheet Preview */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Controls toggle bar */}
          <div className="bg-white/90 border-4 border-purple-100 rounded-3xl p-3 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-sm font-bold text-purple-700 font-display flex items-center gap-1.5 pl-2">
              <Eye className="w-4 h-4" /> Mode Tampilan Pratonton:
            </span>
            <div className="bg-purple-50 p-1 rounded-2xl flex w-full sm:w-auto">
              <button
                onClick={() => setIsTeacherView(true)}
                className={`flex-1 sm:flex-none py-2 px-4.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isTeacherView
                    ? "bg-purple-600 text-white shadow-sm font-display scale-[1.01]"
                    : "text-purple-600 hover:bg-purple-100/50"
                }`}
              >
                🎓 Kunci Jawaban Guru
              </button>
              <button
                onClick={() => setIsTeacherView(false)}
                className={`flex-1 sm:flex-none py-2 px-4.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  !isTeacherView
                    ? "bg-purple-600 text-white shadow-sm font-display scale-[1.01]"
                    : "text-purple-600 hover:bg-purple-100/50"
                }`}
              >
                👧 Lembar Kerja Siswa (Siap Cetak)
              </button>
            </div>
          </div>

          {/* Render Active coordinate points grid */}
          <div className="kawaii-card p-6 bg-white shadow-md">
            <h3 className="text-sm font-extrabold text-gray-500 uppercase tracking-widest mb-3 flex items-center justify-between">
              <span>📊 Grafik Kartesius Interaktif</span>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-bold ${isTeacherView ? 'bg-indigo-50 text-indigo-700 border border-indigo-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
                {isTeacherView ? "PRATONTON JAWABAN" : "TAMPILAN SISWA (KOSONG)"}
              </span>
            </h3>

            {/* The canvas grid wrapper */}
            <CartesianGrid
              initialPoint={initialPoint}
              coordinates={parsedCoordinates}
              showCoordinates={isTeacherView}
              showShape={isTeacherView}
              interactivePointIndex={hoveredPointIndex}
            />

            {/* Bottom info caption */}
            <p className="text-xs text-gray-400 font-medium text-center leading-relaxed mt-3">
              {isTeacherView 
                ? "💡 Arahkan kursor pada koordinat di list bawah untuk menerangi letak titik di grafik." 
                : "💡 Siswa akan mendapat lembar kosong bersumbu presisi untuk memicu koordinat mandiri."}
            </p>
          </div>

          {/* Interactive point coordinates nodes list breakdown (Only in Teacher Mode / show Coordinates List) */}
          {isTeacherView && parsedCoordinates.length > 0 && (
            <div className="kawaii-card p-5 bg-white">
              <h3 className="text-xs font-extrabold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <ListOrdered className="w-4 h-4 text-purple-600" />
                Urutan Koordinat Vertices Terdeteksi ({parsedCoordinates.length} titik)
              </h3>
              <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pr-1">
                {parsedCoordinates.map((pt, index) => {
                  const isInitial = index === 0;
                  return (
                    <div
                      key={`pt-node-${index}`}
                      onMouseEnter={() => setHoveredPointIndex(index)}
                      onMouseLeave={() => setHoveredPointIndex(null)}
                      className={`px-3 py-1.5 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 ${
                        isInitial
                          ? "bg-rose-50 border-rose-200 text-rose-700"
                          : hoveredPointIndex === index
                          ? "bg-purple-100 border-purple-400 text-purple-800 scale-105"
                          : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      <span className="w-4 h-4 rounded-full flex items-center justify-center text-[9px] font-extrabold bg-white border border-current">
                        {isInitial ? "A" : index}
                      </span>
                      ({pt[0]}, {pt[1]})
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. DUAL-RENDERER printable sheet widget container */}
      <main className="max-w-4xl mx-auto px-4 mt-8 w-full flex-grow flex flex-col gap-10">
        
        {/* ==================== HALAMAN 1 ==================== */}
        <div>
          <div className="no-print mb-3 flex items-center justify-between px-4 select-none">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-500 bg-purple-100/60 px-3 py-1 rounded-full flex items-center gap-1">
              📄 HALAMAN 1: Identitas & Papan Gambar
            </span>
            <span className="text-[11px] font-bold text-gray-400">A4 Portrait — Page 1 dari 2</span>
          </div>

          <div className="bg-white rounded-3xl border-2 border-purple-200 p-8 shadow-xl relative sheet-print overflow-hidden">
            
            {/* Aesthetic background decorations */}
            <div className="absolute top-4 left-4 text-2xl select-none opacity-40">☁️</div>
            <div className="absolute top-3 right-6 text-2xl select-none opacity-40">🎈</div>
            <div className="absolute top-18 left-8 text-xl select-none opacity-40">🎨</div>
            <div className="absolute top-24 right-10 text-xl select-none opacity-40">⭐</div>
            <div className="absolute bottom-8 left-8 text-2xl select-none opacity-30">🌸</div>
            <div className="absolute bottom-16 right-8 text-2xl select-none opacity-30">🦋</div>

            {/* Watermark key explanation */}
            <div className="no-print absolute top-30 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-12deg] select-none pointer-events-none opacity-[0.06] flex flex-col items-center">
              <span className="text-[120px] font-black text-purple-700 leading-none">GEOCONNECT</span>
              <span className="text-xl font-extrabold tracking-[20px] uppercase text-purple-800">HALAMAN SATU</span>
            </div>

            <div className="relative z-10 flex flex-col gap-6">
              
              {/* Header branding */}
              <div className="text-center font-sans">
                <span className="text-[10px] bg-purple-100 border border-purple-300 text-purple-700 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest leading-none">
                  Lembar Kerja Peserta Didik (LKPD) Matematika — Halaman 1
                </span>
                <h2 className="text-3xl font-bold font-display text-purple-700 leading-tight tracking-tight mt-2 bubbly-text">
                  WORKSHEET GEOCONNECT
                </h2>
                <p className="text-xs text-gray-500 font-semibold tracking-wide italic leading-none mt-1">
                  Menghubungkan Titik, Melakukan Translasi, Berkreasi Seni Kartesius
                </p>
              </div>

              {/* Pupils metadata writing blocks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-purple-50/50 rounded-2xl border-2 border-dashed border-purple-200 p-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-700 flex-shrink-0">Nama Siswa :</span>
                  <span className="border-b-2 border-dotted border-purple-300 flex-1 h-5 select-none text-transparent">Lorem ipsum</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-700 flex-shrink-0">Kelas :</span>
                  <span className="border-b-2 border-dotted border-purple-300 flex-1 h-5 select-none text-transparent">Lorem ipsum</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-gray-700 flex-shrink-0">No Absen :</span>
                  <span className="border-b-2 border-dotted border-purple-300 flex-1 h-5 select-none text-transparent">Lorem</span>
                </div>
              </div>

              {/* Target item title banner */}
              <div className="bg-sky-50 border-2 border-sky-100 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 shadow-inner">
                <div className="flex items-center gap-2">
                  <span className="p-1 text-2xl w-10 h-10 bg-white border border-sky-200 rounded-xl flex items-center justify-center">🎯</span>
                  <div>
                    <h4 className="text-xs text-sky-700 font-extrabold uppercase tracking-wider">Misi Gambar</h4>
                    <p className="text-sm font-bold text-sky-900 uppercase">
                      MENGGAMBAR BENTUK: {shapeTitle.trim() || "(BELUM ADA JUDUL)"}
                    </p>
                  </div>
                </div>
                <div className="bg-sky-200/50 text-sky-800 text-[11px] font-extrabold px-3 py-1.5 rounded-xl border border-sky-200 flex items-center gap-1">
                  🚀 Awal: ({initialPoint[0]}, {initialPoint[1]})
                </div>
              </div>

              {/* Instructions list box (🌸 PETUNJUK 🌸) */}
              <div className="border-4 border-rose-100 bg-rose-50/40 rounded-3xl p-5 relative">
                <span className="absolute -top-3.5 left-6 bg-rose-500 text-white font-extrabold text-xs px-4.5 py-1.5 rounded-full border-2 border-white shadow-sm flex items-center gap-1">
                  🌸 PETUNJUK PENGERJAAN
                </span>
                <ul className="text-sm text-slate-800 leading-[1.5] font-bold flex flex-col gap-3 pt-2">
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 text-lg leading-none">🌿</span>
                    <span>Mulai dari titik pertama dengan meletakkan pulpen/pinsil di titik koordinat awal: <strong className="text-rose-700 underline underline-offset-2">A(x,y) = A( {initialPoint[0]}, {initialPoint[1]} )</strong>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 text-lg leading-none">🌿</span>
                    <span>Geser koordinat tersebut berurutan sesuai arah translasi yang tertera pada tabel <strong className="text-rose-700">INSTRUKSI TRANSLASI</strong> di Halaman 2.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 text-lg leading-none">🌿</span>
                    <span>Rumus Pergeseran Translasi: <strong className="text-indigo-800">A' = (x + Tx, y + Ty)</strong>. Berikan nama titik baru: <code className="bg-rose-100 text-rose-800 px-1.5 py-0.5 rounded border border-rose-200">T1, T2, dst</code>.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 text-lg leading-none">🌿</span>
                    <span>Hubungkan titik hasil translasi terbaru dengan titik sebelumnya secara langsung membentuk garis lurus.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-rose-500 text-lg leading-none">🌿</span>
                    <span>Lanjutkan memindahkan titik demi titik hingga seluruh instruksi translasi selesai, lalu warnai lukisan kreatifmu!</span>
                  </li>
                </ul>
              </div>

              {/* Cartesian coordinate board in WYSIWYG styles is wider & taller for drawing flexibility */}
              <div className="flex flex-col items-center justify-center py-6 bg-slate-50/30 rounded-3xl border-2 border-slate-100">
                <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-3 select-none">
                  Papan Koordinat Kartesius Guru & Siswa (Lebar & Leluasa)
                </h4>
                <div className="w-full max-w-[580px] aspect-square">
                  <CartesianGrid
                    initialPoint={initialPoint}
                    coordinates={parsedCoordinates}
                    showCoordinates={isTeacherView}
                    showShape={isTeacherView}
                    interactivePointIndex={hoveredPointIndex}
                  />
                </div>
              </div>

              {/* Educational Footer */}
              <div className="border-t border-dashed border-gray-200 pt-4 text-center flex flex-col items-center justify-center gap-1 select-none">
                <p className="font-handwriting text-xl text-purple-700 max-w-2xl leading-relaxed">
                  “ Belajar asik -Matematika menarik-dengan menggambar dengan GeoConnect berbasis permainan dot-to-dot ”
                </p>
                <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">
                  GeoConnect Worksheet Page 1 — Rancang Lembar Belajar Secara Beradab.
                </p>
              </div>

            </div>
          </div>
        </div>

        {/* ==================== HALAMAN 2 ==================== */}
        <div>
          <div className="no-print mb-3 flex items-center justify-between px-4 select-none">
            <span className="text-xs font-bold uppercase tracking-wider text-purple-500 bg-purple-100/60 px-3 py-1 rounded-full flex items-center gap-1">
              📄 HALAMAN 2: Tabel Instruksi Translasi
            </span>
            <span className="text-[11px] font-bold text-gray-400">A4 Portrait — Page 2 dari 2</span>
          </div>

          <div className="bg-white rounded-3xl border-2 border-purple-200 p-8 shadow-xl relative sheet-print overflow-hidden font-sans">
            
            {/* Aesthetic background decorations */}
            <div className="absolute top-4 left-4 text-2xl select-none opacity-40">☁️</div>
            <div className="absolute top-3 right-6 text-2xl select-none opacity-40">🎈</div>
            <div className="absolute top-18 left-8 text-xl select-none opacity-40">🎨</div>
            <div className="absolute top-24 right-10 text-xl select-none opacity-40">⭐</div>
            <div className="absolute bottom-8 left-8 text-2xl select-none opacity-30">🌸</div>
            <div className="absolute bottom-16 right-8 text-2xl select-none opacity-30">🦋</div>

            {/* Watermark key explanation */}
            <div className="no-print absolute top-30 left-1/2 -translate-x-1/2 -translate-y-1/2 rotate-[-12deg] select-none pointer-events-none opacity-[0.06] flex flex-col items-center">
              <span className="text-[120px] font-black text-purple-700 leading-none">GEOCONNECT</span>
              <span className="text-xl font-extrabold tracking-[20px] uppercase text-purple-800">HALAMAN DUA</span>
            </div>

            <div className="relative z-10 flex flex-col gap-6">
              
              {/* Header branding */}
              <div className="text-center font-sans">
                <span className="text-[10px] bg-purple-100 border border-purple-300 text-purple-700 font-extrabold px-3 py-1 rounded-full uppercase tracking-widest leading-none">
                  Lembar Kerja Peserta Didik (LKPD) Matematika — Halaman 2
                </span>
                <h2 className="text-3xl font-bold font-display text-purple-700 leading-tight tracking-tight mt-2 bubbly-text">
                  KOTAK INSTRUKSI PERGESERAN TRANSLASI
                </h2>
                <p className="text-xs text-gray-500 font-semibold tracking-wide italic leading-none mt-1">
                  Gunakan pergeseran titik di bawah untuk melakukan translasi berurutan di papan gambar halaman depan.
                </p>
              </div>

              {/* Transition line banner */}
              <div className="h-1 bg-gradient-to-r from-cyan-300 via-pink-400 to-purple-400 rounded-full my-1"></div>

              {/* Translation values cards panel (🌸 INFORMASI TRANSLASI 🌸) */}
              <div className="border-4 border-teal-100 bg-teal-50/35 rounded-3xl p-6 min-h-[50px]">
                <div className="grid grid-cols-2 xs:grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3.5 pt-2">
                  {calculatedSteps
                    .filter((step) => !(step.vector[0] === 0 && step.vector[1] === 0))
                    .map((step) => {
                      return (
                        <div
                          key={`step-${step.index}`}
                          className="relative rounded-2xl border-2 p-4.5 transition-opacity duration-200 flex flex-col items-center justify-center text-center shadow-sm bg-white border-purple-200 hover:scale-[1.02] transition-transform"
                        >
                          {/* Colored Flower emoji background shading representative */}
                          <span className="absolute -top-2 left-1.5 text-xs select-none">🌸</span>
                          
                          {/* Step identification label */}
                          <span className="text-[10px] font-extrabold text-slate-500 leading-none mb-2 uppercase tracking-wide">
                            Instruksi {step.index}
                          </span>
                          
                          {/* Step Translation Vector values - Combined, giant, easy-to-read, solid black as requested */}
                          <span className="text-xl font-extrabold text-black font-sans leading-none tracking-tight py-1">
                            T{step.index}({step.vector[0]}, {step.vector[1]})
                          </span>

                          {/* Accent cycle color strip indicator */}
                          <div
                            className="w-full h-1.5 rounded-full mt-3.5"
                            style={{ backgroundColor: step.hexColor }}
                          ></div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Starting Point Banner on Screen Halaman 2 */}
              <div className="bg-rose-50 border-4 border-rose-200 rounded-3xl p-6 text-center shadow-sm mt-2">
                <p className="text-black font-extrabold text-lg sm:text-xl md:text-2xl tracking-tight leading-relaxed font-sans block">
                  📍 TITIK AWAL MEMULAI MENGGAMBAR: <span className="bg-white border-2 border-rose-300 px-4 py-1.5 rounded-2xl inline-block mt-2 sm:mt-0 font-black text-rose-700">A({initialPoint[0]}, {initialPoint[1]})</span>
                </p>
              </div>

              {/* Educational Footer Page 2 */}
              <div className="border-t border-dashed border-gray-200 pt-6 text-center flex flex-col items-center justify-center gap-1 select-none">
                <p className="font-handwriting text-xl text-purple-700 max-w-2xl leading-relaxed">
                  “ Belajar asik -Matematika menarik-dengan menggambar dengan GeoConnect berbasis permainan dot-to-dot ”
                </p>
                <p className="text-[10px] text-gray-400 font-bold tracking-widest uppercase">
                  GeoConnect Worksheet Page 2 — Rancang Lembar Belajar Secara Beradab.
                </p>
              </div>

            </div>
          </div>
        </div>

      </main>

      {/* 4. Help Documentation footer block (Hides in Print) */}
      <footer className="no-print max-w-4xl mx-auto px-4 mt-8 w-full text-center text-xs text-gray-400 font-bold uppercase tracking-widest">
        <p>© 2026 Worksheet GeoConnect. Rancang Lembar Belajar Secara Beradab.</p>
      </footer>

      {/* 5. Print Preview Validation Modal overlay */}
      {isValidationModalOpen && (
        <div className="fixed inset-0 z-[999] overflow-y-auto bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[95vh] overflow-hidden shadow-2xl border-4 border-purple-200 flex flex-col transition-all duration-300">
            {/* Modal Header */}
            <div className="bg-gradient-to-r from-purple-700 to-indigo-700 px-6 py-4 flex items-center justify-between text-white select-none">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold font-display uppercase tracking-wider">Pratinjau Lembar Kerja (LKPD)</h3>
                  <p className="text-[11px] text-purple-100 font-medium">A4 Portrait (210 mm × 297 mm) — 100% Identik Saat Cetak / Word</p>
                </div>
              </div>
              <button
                onClick={() => setIsValidationModalOpen(false)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 active:bg-white/30 flex items-center justify-center text-white font-bold transition-all cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body: Focused solely on the A4 worksheet viewport content */}
            <div className="p-6 bg-slate-900 overflow-y-auto flex-1 flex flex-col gap-6 items-center min-h-[60vh]">
              {/* Page 1 */}
              <div className="w-full flex flex-col items-center gap-2">
                <div className="w-full flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-purple-300 tracking-wider">Halaman 1: Identitas & Papan Gambar Kartesius</span>
                  <span className="text-[10px] bg-purple-700/60 border border-purple-500 text-purple-200 font-bold px-2 py-0.5 rounded-full">A4 Page 1</span>
                </div>
                <div className="relative w-full max-w-md aspect-[1/1.414] bg-white shadow-2xl border border-slate-700 rounded-2xl overflow-hidden flex items-center justify-center">
                  <img
                    src={validationImageSrc1}
                    alt="GeoConnect A4 Worksheet Page 1"
                    className="max-w-full max-h-[65vh] object-contain select-none"
                  />
                </div>
              </div>

              {/* Visual Divider line */}
              <div className="w-full border-t-2 border-dashed border-slate-800 my-2"></div>

              {/* Page 2 */}
              <div className="w-full flex flex-col items-center gap-2">
                <div className="w-full flex items-center justify-between px-2">
                  <span className="text-xs font-semibold text-purple-300 tracking-wider">Halaman 2: Tabel Instruksi Pergeseran</span>
                  <span className="text-[10px] bg-purple-700/60 border border-purple-500 text-purple-200 font-bold px-2 py-0.5 rounded-full">A4 Page 2</span>
                </div>
                <div className="relative w-full max-w-md aspect-[1/1.414] bg-white shadow-2xl border border-slate-700 rounded-2xl overflow-hidden flex items-center justify-center">
                  <img
                    src={validationImageSrc2}
                    alt="GeoConnect A4 Worksheet Page 2"
                    className="max-w-full max-h-[65vh] object-contain select-none"
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-gray-50 border-t border-gray-100 flex items-center justify-between gap-4">
              <button
                onClick={() => setIsValidationModalOpen(false)}
                className="kawaii-button bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold text-sm px-5 py-2.5 shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                Kembali Edit
              </button>
              <button
                onClick={handleDownloadDocxDirectly}
                className="kawaii-button bg-purple-600 hover:bg-purple-700 active:bg-purple-800 text-white font-bold text-sm px-6 py-2.5 shadow-md flex items-center gap-2 cursor-pointer transition-all"
              >
                <Download className="w-4.5 h-4.5" />
                Simpan & Unduh Word (.docx)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
