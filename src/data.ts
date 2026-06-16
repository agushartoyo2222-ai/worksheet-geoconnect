export interface PresetShape {
  id: string;
  name: string;
  title: string;
  initialPoint: [number, number];
  coordinates: [number, number][];
  level: 1 | 2 | 3;
}

export const PRESET_SHAPES: PresetShape[] = [
  // ==================== LEVEL 1 (Sederhana - Bidang Dasar) ====================
  {
    id: "segitiga",
    name: "SEGITIGA",
    title: "SEGITIGA SAMA KAKI",
    initialPoint: [0, 4],
    coordinates: [[0, 4], [3, -2], [-3, -2], [0, 4]],
    level: 1
  },
  {
    id: "persegi",
    name: "PERSEGI",
    title: "PERSEGI PRESISI",
    initialPoint: [-3, 3],
    coordinates: [[-3, 3], [3, 3], [3, -3], [-3, -3], [-3, 3]],
    level: 1
  },
  {
    id: "persegi_panjang",
    name: "PERSEGI PANJANG",
    title: "PERSEGI PANJANG SIMETRIS",
    initialPoint: [-4, 2],
    coordinates: [[-4, 2], [4, 2], [4, -2], [-4, -2], [-4, 2]],
    level: 1
  },
  {
    id: "jajar_genjang",
    name: "JAJAR GENJANG",
    title: "JAJAR GENJANG KARTESIUS",
    initialPoint: [-2, 3],
    coordinates: [[-2, 3], [4, 3], [2, -3], [-4, -3], [-2, 3]],
    level: 1
  },
  {
    id: "trapesium",
    name: "TRAPESIUM",
    title: "TRAPESIUM SAMA KAKI",
    initialPoint: [-2, 3],
    coordinates: [[-2, 3], [2, 3], [4, -3], [-4, -3], [-2, 3]],
    level: 1
  },
  {
    id: "layang_layang",
    name: "LAYANG-LAYANG",
    title: "LAYANG-LAYANG INDAH",
    initialPoint: [0, 5],
    coordinates: [[0, 5], [3, 1], [0, -5], [-3, 1], [0, 5]],
    level: 1
  },
  {
    id: "belah_ketupat",
    name: "BELAH KETUPAT",
    title: "BELAH KETUPAT KARTESIUS",
    initialPoint: [0, 4],
    coordinates: [[0, 4], [3, 0], [0, -4], [-3, 0], [0, 4]],
    level: 1
  },
  {
    id: "pentagon",
    name: "PENTAGON",
    title: "SEGI LIMA TERATUR",
    initialPoint: [0, 4],
    coordinates: [[0, 4], [4, 1], [3, -4], [-3, -4], [-4, 1], [0, 4]],
    level: 1
  },
  {
    id: "hexagon",
    name: "HEXAGON",
    title: "SEGI ENAM INDAH",
    initialPoint: [-2, 4],
    coordinates: [[-2, 4], [2, 4], [4, 0], [2, -4], [-2, -4], [-4, 0], [-2, 4]],
    level: 1
  },
  {
    id: "panah_dasar",
    name: "PANAH",
    title: "PANAH PENUNJUK",
    initialPoint: [0, 4],
    coordinates: [[0, 4], [4, 0], [2, 0], [2, -4], [-2, -4], [-2, 0], [-4, 0], [0, 4]],
    level: 1
  },

  // ==================== LEVEL 2 (Sedang - Bentuk Lucu) ====================
  {
    id: "robot",
    name: "ROBOT",
    title: "ROBOT TRANSLASI",
    initialPoint: [2, 7],
    coordinates: [
      [2, 7],
      [3, 8],
      [5, 8],
      [6, 7],
      [6, 5],
      [5, 4],
      [3, 4],
      [2, 5],
      [2, 7]
    ],
    level: 2
  },
  {
    id: "ikan",
    name: "IKAN",
    title: "IKAN HIAS CUTE",
    initialPoint: [4, 0],
    coordinates: [
      [4, 0],
      [1, 3],
      [-3, 1],
      [-5, 3],
      [-5, -3],
      [-3, -1],
      [1, -3],
      [4, 0]
    ],
    level: 2
  },
  {
    id: "kucing",
    name: "KUCING",
    title: "KUCING IMUT",
    initialPoint: [-3, 1],
    coordinates: [
      [-3, 1],
      [-3, 4],
      [-2, 4],
      [-1, 2],
      [1, 2],
      [2, 4],
      [3, 4],
      [3, 1],
      [2, -2],
      [-2, -2],
      [-3, 1]
    ],
    level: 2
  },
  {
    id: "bunga",
    name: "BUNGA",
    title: "BUNGA INDAH",
    initialPoint: [0, 1],
    coordinates: [
      [0, 1],
      [1, 3],
      [2, 1],
      [4, 2],
      [3, 0],
      [4, -2],
      [2, -1],
      [1, -3],
      [0, -1],
      [-1, -3],
      [-2, -1],
      [-4, -2],
      [-3, 0],
      [-4, 2],
      [-2, 1],
      [-1, 3],
      [0, 1]
    ],
    level: 2
  },
  {
    id: "pohon",
    name: "POHON",
    title: "POHON GEMBIRA",
    initialPoint: [0, 5],
    coordinates: [
      [0, 5],
      [3, 1],
      [1, 1],
      [4, -2],
      [1, -2],
      [1, -5],
      [-1, -5],
      [-1, -2],
      [-4, -2],
      [-1, 1],
      [-3, 1],
      [0, 5]
    ],
    level: 2
  },
  {
    id: "kapal",
    name: "KAPAL",
    title: "KAPAL LAYAR PELAUT",
    initialPoint: [-5, 0],
    coordinates: [
      [-5, 0],
      [-2, 2],
      [-2, 0],
      [0, 4],
      [0, 0],
      [3, 3],
      [3, 0],
      [5, 0],
      [3, -3],
      [-3, -3],
      [-5, 0]
    ],
    level: 2
  },
  {
    id: "bintang",
    name: "BINTANG",
    title: "BINTANG BERSINAR",
    initialPoint: [0, 6],
    coordinates: [
      [0, 6],
      [2, 2],
      [6, 2],
      [3, -1],
      [4, -5],
      [0, -3],
      [-4, -5],
      [-3, -1],
      [-6, 2],
      [-2, 2],
      [0, 6]
    ],
    level: 2
  },
  {
    id: "mahkota",
    name: "MAHKOTA",
    title: "MAHKOTA KERAJAAN",
    initialPoint: [-4, -2],
    coordinates: [[-4, -2], [-4, 3], [-2, 1], [0, 4], [2, 1], [4, 3], [4, -2], [-4, -2]],
    level: 2
  },
  {
    id: "kunci",
    name: "KUNCI",
    title: "KUNCI EMAS",
    initialPoint: [-4, 1],
    coordinates: [[-4, 1], [-1, 1], [-1, 3], [1, 3], [1, 1], [5, 1], [5, -1], [3, -1], [3, -2], [2, -2], [2, -1], [1, -1], [1, -3], [-1, -3], [-1, -1], [-4, -1], [-4, 1]],
    level: 2
  },
  {
    id: "kupu_kupu",
    name: "KUPU-KUPU",
    title: "KUPU-KUPU UNYU",
    initialPoint: [0, 2],
    coordinates: [
      [0, 2],
      [2, 4],
      [4, 4],
      [2, 1],
      [4, -2],
      [2, -2],
      [0, -1],
      [-2, -2],
      [-4, -2],
      [-2, 1],
      [-4, 4],
      [-2, 4],
      [0, 2]
    ],
    level: 2
  },

  // ==================== LEVEL 3 (Sulit - Kreasi Kompleks) ====================
  {
    id: "roket",
    name: "ROKET",
    title: "ROKET ANTARIKSA",
    initialPoint: [0, 6],
    coordinates: [
      [0, 6],
      [2, 3],
      [2, -3],
      [4, -5],
      [2, -5],
      [1, -4],
      [-1, -4],
      [-2, -5],
      [-4, -5],
      [-2, -3],
      [-2, 3],
      [0, 6]
    ],
    level: 3
  },
  {
    id: "mobil",
    name: "MOBIL",
    title: "MOBIL BALAP",
    initialPoint: [-4, -2],
    coordinates: [
      [-4, -2],
      [-4, 1],
      [-2, 1],
      [-1, 3],
      [3, 3],
      [4, 1],
      [5, 1],
      [5, -2],
      [3, -2],
      [2, -1],
      [1, -2],
      [-1, -2],
      [-2, -1],
      [-3, -2],
      [-4, -2]
    ],
    level: 3
  },
  {
    id: "pesawat",
    name: "PESAWAT",
    title: "PESAWAT TERBANG",
    initialPoint: [0, 6],
    coordinates: [
      [0, 6],
      [1, 2],
      [5, 1],
      [1, 0],
      [1, -4],
      [3, -5],
      [0, -5],
      [-3, -5],
      [-1, -4],
      [-1, 0],
      [-5, 1],
      [-1, 2],
      [0, 6]
    ],
    level: 3
  },
  {
    id: "dinosaurus",
    name: "DINOSAURUS",
    title: "BRONTOSAURUS UNYU",
    initialPoint: [-5, -4],
    coordinates: [
      [-5, -4],
      [-4, 1],
      [-3, 5],
      [-1, 5],
      [-2, 3],
      [1, 1],
      [4, 1],
      [5, -4],
      [4, -4],
      [3, -2],
      [1, -4],
      [0, -4],
      [-1, -2],
      [-3, -4],
      [-5, -4]
    ],
    level: 3
  },
  {
    id: "gajah",
    name: "GAJAH",
    title: "GAJAH BESAR",
    initialPoint: [-5, -2],
    coordinates: [
      [-5, -2],
      [-5, 2],
      [-2, 2],
      [-1, 4],
      [1, 4],
      [1, 1],
      [3, 1],
      [4, 2],
      [5, 2],
      [5, -1],
      [4, -1],
      [3, -3],
      [2, -3],
      [2, -1],
      [0, -1],
      [0, -3],
      [-1, -3],
      [-1, -1],
      [-3, -1],
      [-3, -3],
      [-4, -3],
      [-4, -2],
      [-5, -2]
    ],
    level: 3
  },
  {
    id: "burung",
    name: "BURUNG",
    title: "SILUET BURUNG TERBANG",
    initialPoint: [-4, 2],
    coordinates: [
      [-4, 2],
      [-2, 4],
      [1, 4],
      [4, 1],
      [5, -2],
      [3, -1],
      [2, -3],
      [1, -1],
      [-1, -3],
      [-1, -1],
      [-3, -1],
      [-5, -3],
      [-4, 2]
    ],
    level: 3
  },
  {
    id: "cupcake",
    name: "CUPCAKE",
    title: "CUPCAKE MANIS",
    initialPoint: [-3, 1],
    coordinates: [
      [-3, 1],
      [-2, 3],
      [0, 5],
      [2, 3],
      [3, 1],
      [2, -4],
      [-2, -4],
      [-3, 1]
    ],
    level: 3
  },
  {
    id: "siput",
    name: "SIPUT",
    title: "SIPUT SEDERHANA",
    initialPoint: [-5, -3],
    coordinates: [
      [-5, -3],
      [-5, -1],
      [-4, -1],
      [-3, 2],
      [1, 2],
      [3, 0],
      [3, -3],
      [1, -3],
      [2, -1],
      [0, 1],
      [-2, 1],
      [-3, -1],
      [-3, -3],
      [-5, -3]
    ],
    level: 3
  },
  {
    id: "pedang",
    name: "PEDANG",
    title: "PEDANG KSATRIA",
    initialPoint: [0, -5],
    coordinates: [
      [0, -5],
      [1, -4],
      [1, -2],
      [2, -2],
      [2, -1],
      [1, -1],
      [1, 5],
      [0, 6],
      [-1, 5],
      [-1, -1],
      [-2, -1],
      [-2, -2],
      [-1, -2],
      [-1, -4],
      [0, -5]
    ],
    level: 3
  },
  {
    id: "jam_pasir",
    name: "JAM PASIR",
    title: "JAM PASIR KLASIK",
    initialPoint: [-3, 4],
    coordinates: [
      [-3, 4],
      [3, 4],
      [1, 1],
      [1, -1],
      [3, -4],
      [-3, -4],
      [-1, -1],
      [-1, 1],
      [-3, 4]
    ],
    level: 3
  }
];

export interface TranslationStep {
  index: number;
  from: [number, number];
  to: [number, number];
  vector: [number, number];
  label: string; // Tn, e.g. T1, T2
  color: string; // Flower background color name
  hexColor: string; // Real color code for docx and front-end flower icon
}

export const FLOWER_COLORS = [
  { name: "Merah", hex: "#FB7185", bg: "bg-rose-100 border-rose-400 text-rose-700" },          // Merah Muda (Bright Rose)
  { name: "Oranye", hex: "#FDBA74", bg: "bg-orange-100 border-orange-400 text-orange-700" },  // Oranye (Peach/Orange)
  { name: "Kuning", hex: "#FDE047", bg: "bg-yellow-105 border-yellow-400 text-yellow-700" },  // Kuning
  { name: "Hijau", hex: "#86EFAC", bg: "bg-green-100 border-green-400 text-green-700" },      // Hijau
  { name: "Biru", hex: "#93C5FD", bg: "bg-blue-100 border-blue-400 text-blue-700" },        // Biru
  { name: "Ungu", hex: "#C084FC", bg: "bg-purple-100 border-purple-400 text-purple-700" },    // Ungu
  { name: "Pink", hex: "#F472B6", bg: "bg-pink-100 border-pink-400 text-pink-700" },        // Pink
  { name: "Toska", hex: "#5EEAD4", bg: "bg-teal-100 border-teal-400 text-teal-700" },        // Toska (Teal)
  { name: "Lavender", hex: "#E9D5FF", bg: "bg-fuchsia-100 border-fuchsia-400 text-fuchsia-700" }, // Lavender/Fuchsia
  { name: "Peach", hex: "#FFEDD5", bg: "bg-amber-100 border-amber-400 text-amber-700" }       // Peach/Amber
];
