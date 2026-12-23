export type ObjectGroup = 'star' | 'planet' | 'deep'

export interface Quiz {
  q: string
  options: string[]
  answer: number
  explain: string
}

export interface CelestialObject {
  id: string
  name: string
  subtitle: string
  group: ObjectGroup
  kind: string // tekstur / jenis visual
  color: string
  description: string
  stats: {
    diameter: string
    temp: string
    distance: string
    gravity: string
  }
  compLabel: string
  composition: { name: string; pct: number }[]
  compNote?: string
  extra: { label: string; value: string }[]
  facts: string[]
  /** rasio diameter terhadap Bumi (untuk perbandingan ukuran); null jika tidak relevan */
  earthRatio: number | null
  compareNote?: string
  quiz: Quiz
  /** data orbit (planet) */
  orbit?: { au: number; periodYears: number; exploreR: number; spinHours: number; tilt: number; radius: number }
}

const R = (n: number) => 0.34 * Math.pow(n, 0.45) // radius tampilan (diperbesar agar terlihat)

export const SUN_RADIUS = 2.6

export const PLANETS: CelestialObject[] = [
  {
    id: 'mercury', name: 'Merkurius', subtitle: 'Planet terdalam & tercepat', group: 'planet', kind: 'rock-grey', color: '#a8a29e',
    description: 'Merkurius adalah planet terkecil dan terdekat dengan Matahari. Tanpa atmosfer berarti, permukaannya penuh kawah dan suhunya berayun ekstrem antara siang dan malam.',
    stats: { diameter: '4.879 km', temp: '167 °C (−180 s.d. 430 °C)', distance: '57,9 juta km (0,39 AU)', gravity: '3,7 m/s² (0,38 g)' },
    compLabel: 'Eksosfer (sangat tipis)',
    composition: [{ name: 'Oksigen', pct: 42 }, { name: 'Natrium', pct: 29 }, { name: 'Hidrogen', pct: 22 }, { name: 'Helium', pct: 6 }],
    extra: [{ label: 'Periode orbit', value: '88 hari Bumi' }, { label: 'Satu hari matahari', value: '176 hari Bumi' }, { label: 'Satelit alami', value: '0' }],
    facts: ['Satu tahun di Merkurius (88 hari) lebih singkat daripada satu hari matahari-nya (176 hari).', 'Meski paling dekat dengan Matahari, Merkurius bukan planet terpanas — itu Venus.', 'Kutub-kutubnya punya kawah yang tak pernah tersinari Matahari dan menyimpan es air.'],
    earthRatio: 0.383,
    quiz: { q: 'Mengapa suhu Merkurius berubah sangat ekstrem antara siang dan malam?', options: ['Ia memiliki atmosfer tebal', 'Hampir tidak punya atmosfer untuk menahan panas', 'Ia berputar sangat cepat', 'Ia tertutup lautan'], answer: 1, explain: 'Tanpa atmosfer yang berarti, panas siang hari cepat hilang ke angkasa saat malam.' },
    orbit: { au: 0.387, periodYears: 0.2408, exploreR: 6.2, spinHours: 1407, tilt: 0.03, radius: R(0.383) },
  },
  {
    id: 'venus', name: 'Venus', subtitle: 'Planet terpanas', group: 'planet', kind: 'venus', color: '#e8c27a',
    description: 'Venus punya ukuran mirip Bumi, tetapi atmosfer karbon dioksida yang sangat tebal memerangkap panas lewat efek rumah kaca ekstrem, menjadikannya planet terpanas di Tata Surya.',
    stats: { diameter: '12.104 km', temp: '464 °C', distance: '108,2 juta km (0,72 AU)', gravity: '8,87 m/s² (0,90 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Karbon dioksida', pct: 96.5 }, { name: 'Nitrogen', pct: 3.5 }],
    extra: [{ label: 'Periode orbit', value: '224,7 hari Bumi' }, { label: 'Rotasi', value: '243 hari (retrograd)' }, { label: 'Tekanan permukaan', value: '≈ 92× Bumi' }],
    facts: ['Venus berotasi berlawanan arah dengan kebanyakan planet, sehingga Matahari terbit di barat.', 'Tekanan di permukaannya setara berada ±900 m di bawah laut Bumi.', 'Awan Venus terdiri dari tetesan asam sulfat.'],
    earthRatio: 0.949,
    quiz: { q: 'Apa penyebab utama Venus menjadi planet terpanas?', options: ['Jaraknya terdekat dengan Matahari', 'Efek rumah kaca dari atmosfer CO₂ tebal', 'Aktivitas gunung berapi di lautan', 'Inti planet yang sangat besar'], answer: 1, explain: 'Meski Merkurius lebih dekat ke Matahari, atmosfer CO₂ Venus memerangkap panas.' },
    orbit: { au: 0.723, periodYears: 0.6152, exploreR: 10.2, spinHours: -5832, tilt: 3.1, radius: R(0.949) },
  },
  {
    id: 'earth', name: 'Bumi', subtitle: 'Satu-satunya rumah yang kita kenal', group: 'planet', kind: 'earth', color: '#4f8ff7',
    description: 'Bumi adalah satu-satunya tempat di alam semesta yang diketahui menopang kehidupan. Air cair di permukaan, atmosfer pelindung, dan medan magnet menciptakan kondisi yang stabil.',
    stats: { diameter: '12.742 km', temp: '15 °C', distance: '149,6 juta km (1 AU)', gravity: '9,81 m/s² (1 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Nitrogen', pct: 78 }, { name: 'Oksigen', pct: 21 }, { name: 'Argon', pct: 0.9 }, { name: 'Lainnya', pct: 0.1 }],
    extra: [{ label: 'Periode orbit', value: '365,25 hari' }, { label: 'Rotasi', value: '23 j 56 m' }, { label: 'Satelit alami', value: '1 (Bulan)' }],
    facts: ['Sekitar 71% permukaan Bumi tertutup air.', 'Bumi adalah planet berbatu terpadat di Tata Surya.', 'Kemiringan sumbu 23,4° menyebabkan pergantian musim.'],
    earthRatio: 1,
    quiz: { q: 'Berapa persen kira-kira permukaan Bumi yang tertutup air?', options: ['31%', '50%', '71%', '90%'], answer: 2, explain: 'Sekitar 71% permukaan Bumi adalah samudra, sehingga ia dijuluki "Planet Biru".' },
    orbit: { au: 1, periodYears: 1, exploreR: 14.2, spinHours: 23.93, tilt: 0.41, radius: R(1) },
  },
  {
    id: 'mars', name: 'Mars', subtitle: 'Planet Merah', group: 'planet', kind: 'mars', color: '#d9694a',
    description: 'Mars adalah dunia gurun dingin dengan gunung berapi raksasa dan ngarai terdalam di Tata Surya. Bukti menunjukkan air cair pernah mengalir di permukaannya miliaran tahun lalu.',
    stats: { diameter: '6.779 km', temp: '−65 °C', distance: '227,9 juta km (1,52 AU)', gravity: '3,71 m/s² (0,38 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Karbon dioksida', pct: 95 }, { name: 'Nitrogen', pct: 2.8 }, { name: 'Argon', pct: 2 }, { name: 'Lainnya', pct: 0.2 }],
    extra: [{ label: 'Periode orbit', value: '687 hari Bumi' }, { label: 'Hari (sol)', value: '24 j 37 m' }, { label: 'Satelit alami', value: '2 (Phobos, Deimos)' }],
    facts: ['Olympus Mons setinggi ±22 km — hampir 2,5× Gunung Everest.', 'Warna merahnya berasal dari besi oksida (karat) di debu permukaan.', 'Valles Marineris membentang lebih dari 4.000 km.'],
    earthRatio: 0.532,
    quiz: { q: 'Apa yang membuat Mars tampak merah?', options: ['Lava yang mengalir', 'Besi oksida (karat) di permukaan', 'Atmosfer metana', 'Lautan yang menguap'], answer: 1, explain: 'Debu kaya besi oksida memberi Mars warna kemerahan.' },
    orbit: { au: 1.524, periodYears: 1.8808, exploreR: 18.4, spinHours: 24.62, tilt: 0.44, radius: R(0.532) },
  },
  {
    id: 'jupiter', name: 'Jupiter', subtitle: 'Raksasa gas terbesar', group: 'planet', kind: 'jupiter', color: '#d8b48f',
    description: 'Jupiter adalah planet terbesar: massanya 2,5× gabungan semua planet lain. Bintik Merah Raksasa adalah badai yang telah berkecamuk setidaknya ratusan tahun.',
    stats: { diameter: '142.984 km', temp: '−110 °C (puncak awan)', distance: '778,5 juta km (5,20 AU)', gravity: '24,79 m/s² (2,53 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Hidrogen', pct: 90 }, { name: 'Helium', pct: 10 }],
    extra: [{ label: 'Periode orbit', value: '11,86 tahun' }, { label: 'Rotasi', value: '9 j 56 m' }, { label: 'Satelit alami', value: '90+ (4 Galilean)' }],
    facts: ['Bintik Merah Raksasa cukup besar untuk memuat satu Bumi.', 'Jupiter berputar paling cepat — satu hari hanya ±10 jam.', 'Bulan Europa diduga menyimpan lautan air di bawah kerak esnya.'],
    earthRatio: 11.2,
    quiz: { q: 'Planet manakah yang memiliki hari terpendek (rotasi tercepat)?', options: ['Bumi', 'Merkurius', 'Jupiter', 'Venus'], answer: 2, explain: 'Jupiter berotasi sekali dalam sekitar 9 jam 56 menit.' },
    orbit: { au: 5.203, periodYears: 11.862, exploreR: 23.4, spinHours: 9.93, tilt: 0.05, radius: R(11.2) },
  },
  {
    id: 'saturn', name: 'Saturnus', subtitle: 'Penguasa cincin', group: 'planet', kind: 'saturn', color: '#e6d3a0',
    description: 'Saturnus terkenal dengan sistem cincin esnya yang spektakuler. Ia adalah planet dengan kepadatan terendah — lebih ringan daripada air.',
    stats: { diameter: '120.536 km', temp: '−140 °C', distance: '1,43 miliar km (9,54 AU)', gravity: '10,44 m/s² (1,07 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Hidrogen', pct: 96 }, { name: 'Helium', pct: 3 }, { name: 'Lainnya', pct: 1 }],
    extra: [{ label: 'Periode orbit', value: '29,46 tahun' }, { label: 'Rotasi', value: '10 j 34 m' }, { label: 'Satelit alami', value: '270+ (Titan terbesar)' }],
    facts: ['Cincinnya membentang ±280.000 km tetapi rata-rata hanya setebal puluhan meter.', 'Kepadatannya (0,69 g/cm³) lebih kecil dari air — secara teori ia akan mengapung.', 'Di kutub utaranya ada badai heksagonal raksasa.'],
    earthRatio: 9.45,
    quiz: { q: 'Cincin Saturnus sebagian besar tersusun dari…', options: ['Debu vulkanik', 'Gas hidrogen', 'Bongkahan es dan batu', 'Plasma'], answer: 2, explain: 'Cincin terdiri dari partikel es air dan sedikit batu, dari butiran hingga seukuran rumah.' },
    orbit: { au: 9.537, periodYears: 29.457, exploreR: 29.2, spinHours: 10.55, tilt: 0.47, radius: R(9.45) },
  },
  {
    id: 'uranus', name: 'Uranus', subtitle: 'Raksasa es yang berguling', group: 'planet', kind: 'uranus', color: '#8fd9e0',
    description: 'Uranus berotasi hampir "rebah" dengan kemiringan sumbu 98°, kemungkinan akibat tabrakan besar di masa lalu. Warna cyan-nya berasal dari metana di atmosfer.',
    stats: { diameter: '51.118 km', temp: '−195 °C', distance: '2,87 miliar km (19,19 AU)', gravity: '8,69 m/s² (0,89 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Hidrogen', pct: 83 }, { name: 'Helium', pct: 15 }, { name: 'Metana', pct: 2 }],
    extra: [{ label: 'Periode orbit', value: '84,0 tahun' }, { label: 'Kemiringan sumbu', value: '97,8°' }, { label: 'Satelit alami', value: '28' }],
    facts: ['Satu musim di Uranus berlangsung sekitar 21 tahun Bumi.', 'Ia punya cincin tipis yang gelap — ditemukan tahun 1977.', 'Termasuk "raksasa es" karena banyak air, amonia, dan metana beku di dalamnya.'],
    earthRatio: 4.01,
    quiz: { q: 'Apa yang unik dari rotasi Uranus?', options: ['Berputar mundur sangat lambat', 'Sumbunya miring ±98° sehingga seperti berguling', 'Tidak berotasi sama sekali', 'Rotasi lebih cepat dari Jupiter'], answer: 1, explain: 'Kemiringan 98° membuat kutubnya bergantian menghadap Matahari selama puluhan tahun.' },
    orbit: { au: 19.19, periodYears: 84.01, exploreR: 34.6, spinHours: -17.24, tilt: 1.71, radius: R(4.01) },
  },
  {
    id: 'neptune', name: 'Neptunus', subtitle: 'Dunia berangin kencang', group: 'planet', kind: 'neptune', color: '#4a6dfc',
    description: 'Neptunus adalah planet terjauh. Di sana berhembus angin supersonik tercepat di Tata Surya, hingga sekitar 2.000 km/jam.',
    stats: { diameter: '49.528 km', temp: '−200 °C', distance: '4,50 miliar km (30,07 AU)', gravity: '11,15 m/s² (1,14 g)' },
    compLabel: 'Komposisi atmosfer',
    composition: [{ name: 'Hidrogen', pct: 80 }, { name: 'Helium', pct: 19 }, { name: 'Metana', pct: 1 }],
    extra: [{ label: 'Periode orbit', value: '164,8 tahun' }, { label: 'Rotasi', value: '16 j 6 m' }, { label: 'Satelit alami', value: '16 (Triton terbesar)' }],
    facts: ['Neptunus ditemukan lewat perhitungan matematis (1846) sebelum teleskop melihatnya.', 'Sejak ditemukan, ia baru menyelesaikan satu orbit penuh pada 2011.', 'Triton mengorbit berlawanan arah — kemungkinan objek Sabuk Kuiper yang tertangkap.'],
    earthRatio: 3.88,
    quiz: { q: 'Neptunus ditemukan dengan cara…', options: ['Foto satelit', 'Perhitungan matematis dari gangguan orbit Uranus', 'Penjelajahan wahana Voyager', 'Radar dari Bumi'], answer: 1, explain: 'Le Verrier dan Adams memprediksi posisinya dari penyimpangan orbit Uranus; Galle mengamatinya pada 1846.' },
    orbit: { au: 30.07, periodYears: 164.8, exploreR: 39.6, spinHours: 16.1, tilt: 0.49, radius: R(3.88) },
  },
]

export const SUN: CelestialObject = {
  id: 'sun', name: 'Matahari', subtitle: 'Bintang kita', group: 'star', kind: 'sun', color: '#ffb02e',
  description: 'Matahari adalah bintang katai kuning (tipe G2V) yang menyumbang 99,86% massa Tata Surya. Di intinya, fusi hidrogen menjadi helium menghasilkan energi yang menopang kehidupan di Bumi.',
  stats: { diameter: '1.392.700 km', temp: '5.500 °C (permukaan) · 15 juta °C (inti)', distance: '0 (pusat) · 8 menit cahaya dari Bumi', gravity: '274 m/s² (27,9 g)' },
  compLabel: 'Komposisi (massa)',
  composition: [{ name: 'Hidrogen', pct: 73 }, { name: 'Helium', pct: 25 }, { name: 'Unsur lain', pct: 2 }],
  extra: [{ label: 'Umur', value: '±4,6 miliar tahun' }, { label: 'Sisa umur deret utama', value: '±5 miliar tahun' }, { label: 'Massa', value: '333.000× Bumi' }],
  facts: ['Sekitar 1,3 juta Bumi dapat dimuat di dalam volume Matahari.', 'Cahaya Matahari butuh ±8 menit 20 detik untuk sampai ke Bumi.', 'Energi di inti butuh ratusan ribu tahun untuk merambat ke permukaan sebelum menjadi cahaya.'],
  earthRatio: 109.2,
  quiz: { q: 'Proses apa yang menghasilkan energi di inti Matahari?', options: ['Pembakaran kimia', 'Fusi nuklir hidrogen menjadi helium', 'Fisi uranium', 'Gesekan gas'], answer: 1, explain: 'Pada suhu ±15 juta °C, inti hidrogen bergabung menjadi helium dan melepas energi.' },
}

export const DEEP: CelestialObject[] = [
  {
    id: 'sgra', name: 'Sagittarius A*', subtitle: 'Lubang hitam supermasif Bima Sakti', group: 'deep', kind: 'blackhole', color: '#ff9d3c',
    description: 'Di pusat galaksi kita bersemayam lubang hitam supermasif dengan massa ±4,3 juta Matahari. Gambarnya pertama kali ditangkap Event Horizon Telescope pada 2022. "Gargantua" dalam film Interstellar adalah versi fiksi yang jauh lebih masif (±100 juta Matahari).',
    stats: { diameter: '≈ 24 juta km (cakrawala peristiwa)', temp: 'Gas akresi hingga jutaan °C', distance: '±26.700 tahun cahaya dari Bumi', gravity: 'Tak terhingga di singularitas' },
    compLabel: 'Komposisi', composition: [], compNote: 'Massa ±4,3 juta M☉ terkompresi dalam cakrawala peristiwa; materi di sekitarnya berupa plasma H dan He panas.',
    extra: [{ label: 'Massa', value: '≈ 4,3 juta M☉' }, { label: 'Jari-jari Schwarzschild', value: '≈ 12 juta km' }, { label: 'Citra EHT', value: '12 Mei 2022' }],
    facts: ['Bintang S2 mengelilinginya dalam ±16 tahun dengan kecepatan >7.000 km/s.', 'Cakrawala peristiwa adalah batas tanpa-kembali: tak ada cahaya yang bisa lolos.', 'Waktu melambat di dekat lubang hitam akibat dilatasi gravitasi (relativitas umum).'],
    earthRatio: null, compareNote: 'Cakrawala peristiwa ≈ 1.900× diameter Bumi',
    quiz: { q: 'Apa yang dimaksud cakrawala peristiwa (event horizon)?', options: ['Permukaan padat lubang hitam', 'Batas tanpa-kembali, cahaya pun tak bisa lolos', 'Cincin gas di sekeliling lubang hitam', 'Pusat singularitas'], answer: 1, explain: 'Di dalam batas ini kecepatan lepas melampaui kecepatan cahaya.' },
  },
  {
    id: 'orion', name: 'Nebula Orion (M42)', subtitle: 'Pembibitan bintang terdekat', group: 'deep', kind: 'nebula', color: '#ff6fa8',
    description: 'Nebula Orion adalah awan gas dan debu tempat bintang-bintang baru lahir. Terlihat dengan mata telanjang sebagai noda kabur di "pedang" rasi Orion.',
    stats: { diameter: '≈ 24 tahun cahaya', temp: '±10.000 K (gas terionisasi)', distance: '±1.344 tahun cahaya', gravity: 'Sangat rendah (awan gas)' },
    compLabel: 'Komposisi gas', composition: [{ name: 'Hidrogen', pct: 90 }, { name: 'Helium', pct: 9 }, { name: 'Unsur berat', pct: 1 }],
    extra: [{ label: 'Massa', value: '≈ 2.000 M☉' }, { label: 'Bintang muda', value: '> 700 (Gugus Trapezium)' }, { label: 'Umur gugus', value: '±2 juta tahun' }],
    facts: ['Cahaya ultraviolet dari bintang Trapezium membuat gas hidrogen berpendar.', 'Hubble dan JWST menemukan cakram protoplanet (proplyd) di dalamnya.', 'Cahaya dari nebula ini berangkat ±1.344 tahun lalu.'],
    earthRatio: null, compareNote: 'Lebarnya ≈ 1,5 juta kali jarak Bumi–Matahari',
    quiz: { q: 'Apa peran utama nebula seperti Orion?', options: ['Tempat bintang baru terbentuk', 'Sisa lubang hitam', 'Pusat galaksi', 'Kumpulan planet kerdil'], answer: 0, explain: 'Gas dan debu runtuh oleh gravitasi menjadi protobintang di wilayah pembentuk bintang.' },
  },
  {
    id: 'pulsar', name: 'Pulsar Kepiting', subtitle: 'Bintang neutron berdenyut', group: 'deep', kind: 'pulsar', color: '#7dd3fc',
    description: 'Pulsar adalah bintang neutron yang berputar cepat dan memancarkan berkas radiasi seperti mercusuar. Pulsar Kepiting (PSR B0531+21) lahir dari supernova yang tercatat astronom pada tahun 1054.',
    stats: { diameter: '≈ 20 km', temp: '±600.000 K (permukaan)', distance: '±6.500 tahun cahaya', gravity: '≈ 2×10¹² m/s²' },
    compLabel: 'Komposisi', composition: [{ name: 'Neutron', pct: 95 }, { name: 'Proton & elektron', pct: 5 }], compNote: 'Materi sangat padat: sesendok teh setara miliaran ton.',
    extra: [{ label: 'Massa', value: '≈ 1,4 M☉' }, { label: 'Rotasi', value: '≈ 30 kali/detik' }, { label: 'Kerapatan', value: '≈ 10¹⁷ kg/m³' }],
    facts: ['Satu sendok teh materi bintang neutron bermassa sekitar satu miliar ton.', 'Pulsar pertama (1967) sempat dijuluki "LGM-1" — Little Green Men.', 'Kestabilan denyutnya bisa menyaingi jam atom.'],
    earthRatio: null, compareNote: 'Diameter ≈ 20 km — seukuran kota, bermassa ±1,4 Matahari',
    quiz: { q: 'Mengapa pulsar tampak "berkedip" dari Bumi?', options: ['Ia benar-benar menyala dan padam', 'Berkas radiasinya menyapu Bumi saat bintang berputar', 'Planet melintas di depannya', 'Debu antarbintang bergetar'], answer: 1, explain: 'Efek mercusuar: berkas radiasi di kutub magnet menyapu arah kita setiap rotasi.' },
  },
  {
    id: 'andromeda', name: 'Galaksi Andromeda (M31)', subtitle: 'Tetangga galaksi terbesar kita', group: 'deep', kind: 'galaxy', color: '#a5b4fc',
    description: 'Andromeda adalah galaksi spiral raksasa terdekat dengan Bima Sakti. Ia mendekat sekitar 110 km/s dan diperkirakan bertabrakan dengan galaksi kita dalam ±4–5 miliar tahun.',
    stats: { diameter: '≈ 220.000 tahun cahaya', temp: 'Bintang: 3.000 – 30.000+ K', distance: '±2,5 juta tahun cahaya', gravity: 'Massa total ≈ 1–1,5 triliun M☉' },
    compLabel: 'Isi galaksi', composition: [{ name: 'Materi gelap', pct: 85 }, { name: 'Bintang, gas & debu', pct: 15 }],
    extra: [{ label: 'Jumlah bintang', value: '≈ 1 triliun' }, { label: 'Kecepatan mendekat', value: '≈ 110 km/s' }, { label: 'Tabrakan', value: '≈ 4–5 miliar tahun lagi' }],
    facts: ['Andromeda adalah objek terjauh yang bisa dilihat mata telanjang dari langit gelap.', 'Cahaya yang kita lihat berangkat ±2,5 juta tahun lalu.', 'Hasil tabrakan nanti kerap dijuluki "Milkomeda".'],
    earthRatio: null, compareNote: 'Lebar ≈ 2× Bima Sakti',
    quiz: { q: 'Apa yang diperkirakan akan terjadi antara Andromeda dan Bima Sakti?', options: ['Saling menjauh selamanya', 'Bertabrakan dan bergabung dalam miliaran tahun', 'Andromeda meledak', 'Bima Sakti mengorbit Matahari'], answer: 1, explain: 'Keduanya saling tarik-menarik dan akan melebur menjadi galaksi elips raksasa.' },
  },
]

export const ALL_OBJECTS: CelestialObject[] = [SUN, ...PLANETS, ...DEEP]
export const OBJECT_MAP: Record<string, CelestialObject> = Object.fromEntries(ALL_OBJECTS.map((o) => [o.id, o]))
