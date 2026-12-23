export type ArtKind = 'nebula' | 'galaxy' | 'planet' | 'cluster' | 'blackhole' | 'aurora'

export interface DailyItem {
  title: string
  tag: string
  art: { kind: ArtKind; hue: number; seed: number; ring?: boolean }
  fact: string
  body: string
  quick: string[]
}

export const DAILY: DailyItem[] = [
  { title: 'Pilar Penciptaan', tag: 'Nebula · 6.500 tahun cahaya', art: { kind: 'nebula', hue: 20, seed: 11 },
    fact: 'Pilar gas ini setinggi ±4 tahun cahaya dan menjadi tempat bintang baru terbentuk.',
    body: 'Pilar Penciptaan di Nebula Elang (M16) adalah kolom gas hidrogen dan debu dingin. Radiasi ultraviolet dari bintang muda di dekatnya mengikis ujung pilar dan menyingkap kantong gas padat tempat protobintang tumbuh. Gambar Hubble (1995) dan JWST (2022) menjadikannya ikon astronomi.',
    quick: ['Jarak: ±6.500 tahun cahaya', 'Rasi: Serpens', 'Umur gugus: ±5,5 juta tahun'] },
  { title: 'Cincin Saturnus', tag: 'Planet · 1,4 miliar km', art: { kind: 'planet', hue: 40, seed: 5, ring: true },
    fact: 'Cincin Saturnus membentang 280.000 km tetapi rata-rata hanya setebal ±10 meter.',
    body: 'Cincin utama Saturnus tersusun dari partikel es air, dari butiran debu hingga bongkahan sebesar rumah. Pengamatan Cassini menunjukkan cincin kemungkinan relatif muda — ratusan juta tahun — dan perlahan-lahan "hujan" jatuh ke planet.',
    quick: ['Lebar: ±280.000 km', 'Ketebalan: ±10 m (rata-rata)', 'Penyusun: es air'] },
  { title: 'Galaksi Pusaran (M51)', tag: 'Galaksi · 23 juta tahun cahaya', art: { kind: 'galaxy', hue: 220, seed: 3 },
    fact: 'Lengan spiral M51 dipertegas oleh tarikan gravitasi galaksi pendamping kecilnya.',
    body: 'M51 adalah galaksi spiral "grand design" yang berinteraksi dengan NGC 5195. Interaksi tersebut memicu gelombang kepadatan yang memampatkan gas dan memicu pembentukan bintang di sepanjang lengannya yang berwarna biru.',
    quick: ['Jarak: ±23 juta tahun cahaya', 'Rasi: Canes Venatici', 'Diameter: ±76.000 tahun cahaya'] },
  { title: 'Bayangan Lubang Hitam M87*', tag: 'Lubang hitam · 55 juta tahun cahaya', art: { kind: 'blackhole', hue: 28, seed: 8 },
    fact: 'Foto lubang hitam pertama (2019) menampilkan bayangan selebar ±40 miliar km.',
    body: 'Event Horizon Telescope menggabungkan teleskop radio di seluruh dunia menjadi teleskop seukuran Bumi. Citra M87* memperlihatkan cincin plasma terang yang melengkung akibat gravitasi, mengelilingi bayangan gelap cakrawala peristiwa. Massa lubang hitam ini ±6,5 miliar Matahari.',
    quick: ['Massa: ≈ 6,5 miliar M☉', 'Jarak: ±55 juta tahun cahaya', 'Teleskop: EHT (2019)'] },
  { title: 'Gugus Bintang Pleiades', tag: 'Gugus terbuka · 444 tahun cahaya', art: { kind: 'cluster', hue: 210, seed: 21 },
    fact: 'Pleiades (Kartika) dapat dilihat dengan mata telanjang dan dikenal berbagai budaya.',
    body: 'Gugus ini berisi ±1.000 bintang muda panas berusia ±100 juta tahun. Nebula refleksi biru di sekelilingnya adalah debu yang memantulkan cahaya bintang. Dalam banyak budaya Nusantara, ia dipakai sebagai penanda musim tanam.',
    quick: ['Jarak: ±444 tahun cahaya', 'Rasi: Taurus', 'Bintang terang: ±9 terlihat mata'] },
  { title: 'Aurora di Jupiter', tag: 'Fenomena · 778 juta km', art: { kind: 'aurora', hue: 280, seed: 14 },
    fact: 'Aurora Jupiter ratusan kali lebih terang daripada aurora Bumi dan terlihat dalam sinar-X.',
    body: 'Medan magnet Jupiter yang kuat menangkap partikel bermuatan, termasuk dari gunung api bulan Io. Partikel itu menghujani atmosfer di kutub, memancarkan cahaya ultraviolet yang tampak jelas bagi teleskop luar angkasa.',
    quick: ['Medan magnet: ±20.000× Bumi', 'Sumber: Io & angin surya', 'Cahaya: UV & sinar-X'] },
  { title: 'Nebula Cincin (M57)', tag: 'Nebula planetari · 2.300 tahun cahaya', art: { kind: 'nebula', hue: 190, seed: 33 },
    fact: 'Ini adalah selubung gas yang dilepaskan bintang mirip Matahari di akhir hidupnya.',
    body: 'Di tengah cincin berpendar terdapat katai putih — sisa inti bintang. Warna biru-hijau berasal dari oksigen terionisasi, sedangkan tepi merah dari hidrogen dan nitrogen. Nasib Matahari kelak akan serupa.',
    quick: ['Jarak: ±2.300 tahun cahaya', 'Rasi: Lyra', 'Umur nebula: ±6.000–8.000 tahun'] },
  { title: 'Mars: Gunung Olympus', tag: 'Planet · 228 juta km', art: { kind: 'planet', hue: 12, seed: 9 },
    fact: 'Olympus Mons adalah gunung berapi terbesar di Tata Surya, setinggi ±22 km.',
    body: 'Gunung perisai ini selebar ±600 km — seukuran Prancis. Gravitasi Mars yang rendah dan ketiadaan lempeng tektonik memungkinkan lava menumpuk di satu titik selama miliaran tahun.',
    quick: ['Tinggi: ±22 km', 'Lebar: ±600 km', 'Jenis: gunung perisai'] },
  { title: 'Bima Sakti dari Bumi', tag: 'Galaksi rumah · 26.000 tahun cahaya', art: { kind: 'galaxy', hue: 260, seed: 17 },
    fact: 'Pita cahaya yang kita lihat di langit gelap adalah cakram galaksi dilihat dari dalam.',
    body: 'Karena Tata Surya berada di dalam cakram Bima Sakti, kita melihatnya sebagai pita samar berisi miliaran bintang dan awan debu gelap. Di Indonesia, pusat galaksi paling megah tampak pada musim kemarau, sekitar Juni–Agustus.',
    quick: ['Diameter: ±100.000 tahun cahaya', 'Bintang: 100–400 miliar', 'Waktu terbaik: Jun–Agu'] },
  { title: 'Gerhana Matahari Total', tag: 'Fenomena · 150 juta km', art: { kind: 'aurora', hue: 200, seed: 2 },
    fact: 'Matahari 400× lebih besar dari Bulan, tetapi juga 400× lebih jauh — kebetulan yang menciptakan gerhana total.',
    body: 'Saat Bulan menutupi cakram Matahari, korona — atmosfer terluar Matahari bersuhu jutaan derajat — menjadi terlihat. Indonesia menjadi saksi Gerhana Matahari Total 9 Maret 2016 dan gerhana hibrida 20 April 2023.',
    quick: ['Rasio ukuran: ±400', 'Korona: > 1 juta °C', 'Indonesia: 2016 & 2023'] },
  { title: 'Bintang Neutron & Kilonova', tag: 'Peristiwa · 130 juta tahun cahaya', art: { kind: 'blackhole', hue: 200, seed: 40 },
    fact: 'Tabrakan dua bintang neutron pada 2017 (GW170817) menciptakan emas dan platina di alam semesta.',
    body: 'Gelombang gravitasi dan cahaya dari peristiwa ini terdeteksi bersamaan, membuka era astronomi multi-pesan. Spektrum kilonova menunjukkan terbentuknya unsur berat lewat proses-r.',
    quick: ['Peristiwa: GW170817', 'Jarak: ±130 juta tahun cahaya', 'Hasil: unsur berat (emas, platina)'] },
  { title: 'Europa: Samudra Tersembunyi', tag: 'Bulan Jupiter · 628 juta km', art: { kind: 'planet', hue: 190, seed: 27 },
    fact: 'Di bawah kerak esnya, Europa diduga menyimpan samudra air asin lebih banyak daripada semua lautan Bumi.',
    body: 'Retakan es dan kemungkinan pancaran air membuat Europa menjadi target utama pencarian kehidupan. Misi Europa Clipper (diluncurkan Oktober 2024) akan menelitinya lewat puluhan lintasan dekat.',
    quick: ['Diameter: 3.122 km', 'Kerak es: ±15–25 km', 'Misi: Europa Clipper'] },
  { title: 'Nebula Kepala Kuda', tag: 'Nebula gelap · 1.375 tahun cahaya', art: { kind: 'nebula', hue: 340, seed: 6 },
    fact: 'Siluet "kepala kuda" adalah awan debu gelap yang menutupi nebula emisi merah di belakangnya.',
    body: 'Terletak di rasi Orion, bentuknya terpahat oleh angin bintang dan radiasi. Diperkirakan struktur ini akan bertahan sekitar 5 juta tahun sebelum terkikis habis.',
    quick: ['Jarak: ±1.375 tahun cahaya', 'Rasi: Orion', 'Tinggi: ±3,5 tahun cahaya'] },
]
