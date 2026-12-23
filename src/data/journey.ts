import type { Quiz } from './objects'

export interface JourneyStage {
  id: number
  title: string
  exp: number // eksponen skala (meter)
  meters: number
  narrative: string
  fact: string
  quiz: Quiz
}

export const STAGES: JourneyStage[] = [
  {
    id: 0, title: 'Bumi & Orbit Satelit', exp: 7, meters: 1.3e7,
    narrative: 'Kita mulai dari rumah. Bumi berdiameter 12.742 km. Stasiun Luar Angkasa Internasional mengorbit hanya ±400 km di atas permukaan, sedangkan satelit geostasioner berada di 35.786 km.',
    fact: 'ISS mengelilingi Bumi sekali setiap ±92 menit, atau ±16 kali sehari.',
    quiz: { q: 'Satelit geostasioner tampak diam di langit karena…', options: ['Ia tak bergerak', 'Periode orbitnya sama dengan rotasi Bumi (24 jam)', 'Gravitasinya nol di sana', 'Ia ditarik Bulan'], answer: 1, explain: 'Pada ketinggian ±35.786 km periode orbit = 1 hari sehingga ia selalu di atas titik yang sama.' },
  },
  {
    id: 1, title: 'Bulan', exp: 9, meters: 7.7e8,
    narrative: 'Bulan berjarak rata-rata 384.400 km — kira-kira 30 kali diameter Bumi. Cahaya butuh 1,3 detik untuk menempuhnya. Gravitasi Bulan menyebabkan pasang surut laut.',
    fact: 'Bulan menjauh dari Bumi sekitar 3,8 cm setiap tahun.',
    quiz: { q: 'Berapa lama cahaya dari Bulan sampai ke Bumi?', options: ['±1,3 detik', '±8 menit', '±1 jam', '±1 detik tepat 10'], answer: 0, explain: '384.400 km ÷ 299.792 km/s ≈ 1,28 detik.' },
  },
  {
    id: 2, title: 'Tata Surya Bagian Dalam & Luar', exp: 13, meters: 9.0e12,
    narrative: 'Empat planet berbatu mengorbit dekat Matahari; empat raksasa berada jauh di luar sabuk asteroid. Neptunus, planet terjauh, berada pada 30 AU — cahaya Matahari butuh ±4 jam untuk sampai ke sana.',
    fact: 'Wahana Voyager 1 meninggalkan heliosfer pada 2012 pada jarak ±121 AU.',
    quiz: { q: 'Berapa jarak Neptunus dari Matahari?', options: ['±3 AU', '±10 AU', '±30 AU', '±300 AU'], answer: 2, explain: 'Neptunus mengorbit pada ±30 AU (4,5 miliar km).' },
  },
  {
    id: 3, title: 'Sabuk Kuiper & Awan Oort', exp: 16, meters: 1.5e16,
    narrative: 'Di luar Neptunus terbentang Sabuk Kuiper (30–50 AU) berisi Pluto dan jutaan benda es. Jauh di luar sana, Awan Oort — kulit bola komet — diperkirakan membentang hingga ±100.000 AU, hampir 2 tahun cahaya.',
    fact: 'Komet periode panjang diyakini berasal dari Awan Oort.',
    quiz: { q: 'Pluto terletak di…', options: ['Sabuk asteroid', 'Sabuk Kuiper', 'Awan Oort', 'Orbit Jupiter'], answer: 1, explain: 'Pluto adalah planet kerdil terbesar yang dikenal di Sabuk Kuiper.' },
  },
  {
    id: 4, title: 'Bintang Terdekat: Proxima Centauri', exp: 17, meters: 4.0e16,
    narrative: 'Proxima Centauri berjarak 4,24 tahun cahaya (±40 triliun km). Wahana tercepat kita akan membutuhkan puluhan ribu tahun ke sana. Ia adalah katai merah kecil, bagian dari sistem Alpha Centauri.',
    fact: 'Proxima b — planet seukuran Bumi — mengorbit di zona layak huni bintang ini.',
    quiz: { q: 'Proxima Centauri berjarak sekitar…', options: ['4,24 tahun cahaya', '42 tahun cahaya', '4,24 AU', '424 tahun cahaya'], answer: 0, explain: 'Cahaya dari Proxima butuh sekitar 4,24 tahun untuk sampai ke Bumi.' },
  },
  {
    id: 5, title: 'Galaksi Bima Sakti', exp: 21, meters: 1.9e21,
    narrative: 'Bima Sakti adalah galaksi spiral berpalang berdiameter ±100.000 tahun cahaya dengan 100–400 miliar bintang. Matahari berada ±26.000 tahun cahaya dari pusat dan mengitarinya sekali setiap ±230 juta tahun.',
    fact: 'Sejak Matahari terbentuk, ia baru mengorbit pusat galaksi sekitar 20 kali.',
    quiz: { q: 'Berapa kira-kira diameter Bima Sakti?', options: ['1.000 tahun cahaya', '100.000 tahun cahaya', '1 juta tahun cahaya', '10 miliar tahun cahaya'], answer: 1, explain: 'Cakram Bima Sakti selebar sekitar 100.000 tahun cahaya.' },
  },
  {
    id: 6, title: 'Gugus Galaksi & Alam Semesta Teramati', exp: 26, meters: 8.8e26,
    narrative: 'Galaksi berkumpul dalam gugus dan superkluster, membentuk jaring kosmik berisi filamen dan void. Alam semesta teramati berdiameter ±93 miliar tahun cahaya, berisi ±2 triliun galaksi.',
    fact: 'Kita hanya bisa melihat sejauh cahaya sempat menempuh perjalanan sejak ±13,8 miliar tahun lalu.',
    quiz: { q: 'Struktur skala terbesar alam semesta disebut…', options: ['Tata surya', 'Jaring kosmik (cosmic web)', 'Sabuk Kuiper', 'Awan molekul'], answer: 1, explain: 'Galaksi tersusun dalam filamen dan dinding mengelilingi void raksasa — jaring kosmik.' },
  },
]
