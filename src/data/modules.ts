import type { Quiz } from './objects'

export interface Module {
  id: string
  title: string
  tagline: string
  emoji: string
  accent: string
  summary: string[]
  quiz: Quiz[]
}

export const MODULES: Module[] = [
  {
    id: 'solar', title: 'Dasar Tata Surya', tagline: 'Kenali keluarga Matahari', emoji: '☀', accent: '#f59e0b',
    summary: [
      'Tata Surya terbentuk ±4,6 miliar tahun lalu dari awan gas dan debu yang runtuh.',
      'Ada 8 planet: 4 berbatu (Merkurius–Mars) dan 4 raksasa (Jupiter, Saturnus = gas; Uranus, Neptunus = es).',
      'Sabuk asteroid berada di antara Mars dan Jupiter; Sabuk Kuiper di luar Neptunus.',
      '1 AU (Satuan Astronomi) ≈ 149,6 juta km, yaitu jarak rata-rata Bumi–Matahari.',
    ],
    quiz: [
      { q: 'Berapa jumlah planet di Tata Surya?', options: ['7', '8', '9', '10'], answer: 1, explain: 'Sejak 2006 Pluto digolongkan planet kerdil, sehingga ada 8 planet.' },
      { q: 'Apa itu 1 Satuan Astronomi (AU)?', options: ['Jarak Bumi ke Bulan', 'Jarak rata-rata Bumi ke Matahari', 'Diameter Matahari', 'Jarak Matahari ke bintang terdekat'], answer: 1, explain: '1 AU ≈ 149,6 juta km.' },
      { q: 'Di mana sabuk asteroid utama berada?', options: ['Antara Bumi dan Mars', 'Antara Mars dan Jupiter', 'Antara Saturnus dan Uranus', 'Di luar Neptunus'], answer: 1, explain: 'Sabuk asteroid utama berada di antara orbit Mars dan Jupiter.' },
    ],
  },
  {
    id: 'stars', title: 'Siklus Hidup Bintang', tagline: 'Dari nebula hingga supernova', emoji: '✦', accent: '#8b5cf6',
    summary: [
      'Bintang lahir di nebula: gas runtuh menjadi protobintang, lalu fusi hidrogen menyala.',
      'Sebagian besar hidupnya dihabiskan di deret utama (seperti Matahari saat ini).',
      'Bintang bermassa seperti Matahari menjadi raksasa merah, melepas selubung, lalu menjadi katai putih.',
      'Bintang sangat masif berakhir sebagai supernova, meninggalkan bintang neutron atau lubang hitam.',
    ],
    quiz: [
      { q: 'Di mana bintang terbentuk?', options: ['Di lubang hitam', 'Di nebula gas dan debu', 'Di sabuk asteroid', 'Di inti planet'], answer: 1, explain: 'Awan gas dan debu (nebula) runtuh oleh gravitasi menjadi bintang.' },
      { q: 'Akan menjadi apa Matahari di akhir hidupnya?', options: ['Lubang hitam', 'Bintang neutron', 'Katai putih', 'Supernova'], answer: 2, explain: 'Matahari kurang masif untuk supernova; ia menjadi raksasa merah lalu katai putih.' },
      { q: 'Bintang paling masif biasanya berakhir sebagai…', options: ['Katai coklat', 'Supernova → bintang neutron/lubang hitam', 'Planet', 'Nebula baru tanpa sisa'], answer: 1, explain: 'Inti yang runtuh memicu supernova dan menyisakan bintang neutron atau lubang hitam.' },
    ],
  },
  {
    id: 'blackhole', title: 'Misteri Lubang Hitam', tagline: 'Di balik cakrawala peristiwa', emoji: '◉', accent: '#06b6d4',
    summary: [
      'Lubang hitam adalah wilayah dengan gravitasi begitu kuat sehingga cahaya tak bisa lolos.',
      'Batasnya disebut cakrawala peristiwa; jari-jarinya (Schwarzschild) sebanding dengan massa: r = 2GM/c².',
      'Lubang hitam tidak "menyedot" — dari jarak jauh gravitasinya sama seperti objek bermassa sama.',
      'Cahaya dari cakram akresi dan bayangan lubang hitam pernah difoto Event Horizon Telescope (M87*, 2019 · Sgr A*, 2022).',
    ],
    quiz: [
      { q: 'Mengapa lubang hitam tampak "hitam"?', options: ['Ia menyerap semua warna biru', 'Cahaya di dalam cakrawala peristiwa tak dapat lolos', 'Ia sangat dingin', 'Ia tidak punya massa'], answer: 1, explain: 'Kecepatan lepas di dalam cakrawala melebihi kecepatan cahaya.' },
      { q: 'Jika Matahari tiba-tiba menjadi lubang hitam bermassa sama, orbit Bumi akan…', options: ['Tersedot seketika', 'Tetap sama', 'Menjauh cepat', 'Berhenti'], answer: 1, explain: 'Gravitasi dari jauh hanya bergantung pada massa; orbit Bumi tak berubah (tetapi gelap dan dingin).' },
      { q: 'Apa yang difoto oleh Event Horizon Telescope?', options: ['Bintang di dalam lubang hitam', 'Bayangan dan cincin cahaya di sekitar lubang hitam', 'Singularitas', 'Wormhole'], answer: 1, explain: 'EHT menangkap bayangan lubang hitam dikelilingi cahaya plasma panas.' },
    ],
  },
  {
    id: 'gravity', title: 'Gravitasi & Orbit', tagline: 'Rahasia tarian kosmik', emoji: '◎', accent: '#3b82f6',
    summary: [
      'Hukum gravitasi Newton: gaya antar dua massa ∝ m₁·m₂ / r².',
      'Orbit adalah "jatuh terus-menerus" sambil bergerak ke samping dengan kecepatan cukup.',
      'Hukum Kepler: orbit berbentuk elips; planet bergerak lebih cepat saat dekat Matahari.',
      'Kecepatan orbit lingkaran: v = √(GM/r) — makin dekat, makin cepat. Coba di Space Lab!',
    ],
    quiz: [
      { q: 'Bagaimana bentuk orbit planet menurut Kepler?', options: ['Lingkaran sempurna', 'Elips dengan Matahari di satu fokus', 'Spiral', 'Persegi panjang'], answer: 1, explain: 'Hukum Kepler I: orbit planet berbentuk elips dengan Matahari di salah satu fokus.' },
      { q: 'Jika jarak dua benda digandakan, gaya gravitasinya menjadi…', options: ['2× lebih besar', '½', '¼', '4× lebih besar'], answer: 2, explain: 'Gaya berbanding terbalik dengan kuadrat jarak: 1/2² = ¼.' },
      { q: 'Planet berada paling cepat di orbitnya saat…', options: ['Terjauh dari Matahari', 'Terdekat dengan Matahari', 'Sama saja', 'Sedang sejajar Bulan'], answer: 1, explain: 'Hukum Kepler II: garis planet–Matahari menyapu luas sama dalam waktu sama, sehingga lebih cepat di perihelion.' },
    ],
  },
]

export interface Badge {
  id: string
  name: string
  desc: string
  icon: 'sun' | 'orbit' | 'rocket' | 'sparkles' | 'brain' | 'telescope'
}

export const BADGES: Badge[] = [
  { id: 'solar-explorer', name: 'Solar Explorer', desc: 'Buka detail 5 objek langit berbeda.', icon: 'sun' },
  { id: 'gravity-master', name: 'Gravity Master', desc: 'Luncurkan 10 benda di Space Lab.', icon: 'orbit' },
  { id: 'cosmic-traveler', name: 'Cosmic Traveler', desc: 'Capai tahap akhir Cosmic Journey.', icon: 'rocket' },
  { id: 'deep-voyager', name: 'Deep Space Voyager', desc: 'Kunjungi 3 objek Deep Space.', icon: 'sparkles' },
  { id: 'quiz-master', name: 'Quiz Master', desc: 'Selesaikan 3 modul Academy.', icon: 'brain' },
  { id: 'daily-stargazer', name: 'Daily Stargazer', desc: 'Buka Cosmic Daily.', icon: 'telescope' },
]
