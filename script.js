

/* ── 1. DATA LOKASI MANGROVE ──────────────────────────────────
   Sumber:
   - Dinas Pertanian & Kehutanan Kota Ternate (2009)
   - Majid et al., Jurnal Bioedukasi Universitas Khairun (2016)
   - Mongabay Indonesia (2016)
   Koordinat bersifat estimasi untuk keperluan akademik.
   Ganti dengan koordinat survei lapangan jika tersedia.
   ──────────────────────────────────────────────────────────── */

const mangroveData = [
  {
    id: 1,
    nama: "Mangga Dua",
    kecamatan: "Ternate Selatan",
    lat: 0.773675,
    lng: 127.379989,
    luas: "±0.23 Ha",
    kondisi: "Baik",
    radius: 302.93,
    jenis: ["Sonneratia alba"],
    catatan: "Masuk zona lindung. Keanekaragaman mangrove cukup tinggi dengan tegakan terpencar di pinggir pantai.",
    icon: "🌿"
  },
  {
    id: 2,
    nama: "Gambesi",
    kecamatan: "Ternate Selatan",
    lat: 0.753437,
    lng: 127.338795,
    luas: "±0.54 Ha",
    kondisi: "Baik",
    radius: 282.08,
    jenis: ["Rhizophora apiculata"],
    catatan: "Bakau banyak hidup di kawasan ini. Salah satu kawasan mangrove yang relatif masih terjaga.",
    icon: "🌿"
  },
  {
    id: 3,
    nama: "Rua",
    kecamatan: "Pulau Ternate",
    lat: 0.770320,
    lng: 127.303353,
    luas: "±0.20 Ha",
    kondisi: "Rehabilitasi",
    radius: 168.97,
    jenis: ["Rhizophora apiculata",],
    catatan: "Telah dilakukan penghijauan kembali, namun hasilnya belum maksimal. Terancam pencemaran minyak dari Pelabuhan Pertamina Jambula.",
    icon: "🔄"
  },
];

/* ── 2. WARNA PER KONDISI ─────────────────────────────────── */

const colorMap = {
  "Baik": {
    fill:   "#2e8b5f",
    stroke: "#1a5c42",
    circle: "rgba(46,139,95,0.18)",
    bg:     "#d4edda",
    text:   "#155724"
  },
  "Rusak": {
    fill:   "#c0392b",
    stroke: "#922b21",
    circle: "rgba(192,57,43,0.15)",
    bg:     "#f8d7da",
    text:   "#721c24"
  },
  "Rehabilitasi": {
    fill:   "#e67e22",
    stroke: "#ca6f1e",
    circle: "rgba(230,126,34,0.15)",
    bg:     "#fff3cd",
    text:   "#856404"
  }
};


/* ── 3. INISIALISASI PETA ─────────────────────────────────── */

const map = L.map('map', {
  center: [0.79, 127.365],
  zoom: 12,
  zoomControl: true
});

// Basemap OpenStreetMap
const osmLayer = L.tileLayer(
  'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }
);

// Basemap Citra Satelit (Esri)
const satLayer = L.tileLayer(
  'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
  {
    attribution: '© Esri World Imagery',
    maxZoom: 30
  }
);

// Tampilkan basemap default
osmLayer.addTo(map);

// Kontrol ganti basemap (kanan atas)
L.control.layers(
  {
    "🗺️ Peta Jalan (OSM)": osmLayer,
    "🛰️ Citra Satelit": satLayer
  },
  {},
  { position: 'topright' }
).addTo(map);


/* ── 4. MARKER & CIRCLE ───────────────────────────────────── */

const markers    = {};  // simpan referensi marker per id
const circles    = {};  // simpan referensi circle per id
const layerGroup = L.layerGroup().addTo(map);

/**
 * Buat icon marker custom berbentuk lingkaran berwarna
 * sesuai kondisi mangrove.
 */
function createMarkerIcon(kondisi) {
  const c = colorMap[kondisi];
  return L.divIcon({
    className: '',
    html: `<div style="
      width: 16px;
      height: 16px;
      background: ${c.fill};
      border: 3px solid ${c.stroke};
      border-radius: 50%;
      box-shadow: 0 2px 8px rgba(0,0,0,0.25);
    "></div>`,
    iconSize:    [16, 16],
    iconAnchor:  [8, 8],
    popupAnchor: [0, -12]
  });
}

/**
 * Buat konten HTML untuk popup tiap marker.
 */
function buildPopup(d) {
  const c         = colorMap[d.kondisi];
  const jenisList = d.jenis
    .map(j => `<li style="margin-bottom:2px;">• ${j}</li>`)
    .join('');

  return `
    <div class="popup-inner">
      <div class="popup-header">
        <h4>${d.icon} ${d.nama}</h4>
        <span class="status-pill"
              style="background:${c.bg}; color:${c.text};
                     font-size:11px; padding:2px 9px;
                     border-radius:10px; font-weight:500;">
          ${d.kondisi}
        </span>
      </div>
      <div class="popup-body">
        <div class="popup-row">
          <span>Kecamatan</span>
          <strong>${d.kecamatan}</strong>
        </div>
        <div class="popup-row">
          <span>Estimasi Luas</span>
          <strong>${d.luas}</strong>
        </div>
        <div class="popup-row" style="align-items:flex-start;">
          <span>Spesies</span>
          <ul style="list-style:none; text-align:right;
                     font-size:11px; color:#333; font-weight:500;">
            ${jenisList}
          </ul>
        </div>
        <div class="popup-note">${d.catatan}</div>
      </div>
    </div>
  `;
}

/**
 * Render semua marker & area lingkaran ke peta.
 */
mangroveData.forEach(d => {
  const c = colorMap[d.kondisi];

  // Lingkaran area tutupan mangrove
  const circle = L.circle([d.lat, d.lng], {
    radius:      d.radius,
    color:       c.fill,
    weight:      1.5,
    fillColor:   c.circle,
    fillOpacity: 0.5
  }).addTo(layerGroup);

  // Marker titik lokasi
  const marker = L.marker([d.lat, d.lng], {
    icon: createMarkerIcon(d.kondisi)
  })
    .addTo(layerGroup)
    .bindPopup(buildPopup(d), { maxWidth: 260 });

  // Simpan referensi
  markers[d.id] = marker;
  circles[d.id] = circle;

  // Sinkronkan klik marker → highlight sidebar
  marker.on('click', () => {
    document.querySelectorAll('.loc-item')
            .forEach(el => el.classList.remove('active'));
    const el = document.getElementById('loc-' + d.id);
    if (el) {
      el.classList.add('active');
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  });
});


/* ── 5. SIDEBAR: RENDER DAFTAR LOKASI ────────────────────── */

let activeFilter = 'all';  // filter kondisi aktif
let searchQuery  = '';     // teks pencarian aktif

/**
 * Render ulang daftar lokasi di sidebar
 * berdasarkan filter kondisi + teks pencarian.
 */
function renderList() {
  const list = document.getElementById('locList');
  list.innerHTML = '';
  let count = 0;

  mangroveData.forEach(d => {
    const matchFilter = activeFilter === 'all' || d.kondisi === activeFilter;
    const matchSearch =
      d.nama.toLowerCase().includes(searchQuery) ||
      d.kecamatan.toLowerCase().includes(searchQuery);

    if (!matchFilter || !matchSearch) return;

    count++;
    const c    = colorMap[d.kondisi];
    const item = document.createElement('div');
    item.className = 'loc-item';
    item.id        = 'loc-' + d.id;

    item.innerHTML = `
      <div class="loc-icon" style="background:${c.bg}; font-size:16px;">
        ${d.icon}
      </div>
      <div class="loc-info">
        <div class="loc-name">${d.nama}</div>
        <div class="loc-meta">${d.kecamatan} · ${d.luas}</div>
      </div>
      <span class="status-pill"
            style="background:${c.bg}; color:${c.text};">
        ${d.kondisi}
      </span>
    `;

    // Klik item → zoom ke marker & buka popup
    item.addEventListener('click', () => {
      map.setView([d.lat, d.lng], 15, { animate: true });
      markers[d.id].openPopup();
      document.querySelectorAll('.loc-item')
              .forEach(el => el.classList.remove('active'));
      item.classList.add('active');
    });

    list.appendChild(item);
  });

  // Update badge jumlah lokasi
  document.getElementById('total-count').textContent = count;
}


/* ── 6. FILTER KONDISI ────────────────────────────────────── */

/**
 * Filter marker & daftar berdasarkan kondisi.
 * Dipanggil dari atribut onclick di HTML.
 */
function filterBy(kondisi, btn) {
  activeFilter = kondisi;

  // Update visual tombol aktif
  document.querySelectorAll('.filter-btn')
          .forEach(b => b.classList.remove('active'));
  btn.classList.add('active');

  // Render ulang daftar
  renderList();

  // Tampilkan/sembunyikan marker & circle di peta
  mangroveData.forEach(d => {
    const tampil = kondisi === 'all' || d.kondisi === kondisi;
    if (tampil) {
      if (!layerGroup.hasLayer(markers[d.id])) {
        layerGroup.addLayer(markers[d.id]);
        layerGroup.addLayer(circles[d.id]);
      }
    } else {
      layerGroup.removeLayer(markers[d.id]);
      layerGroup.removeLayer(circles[d.id]);
    }
  });
}


/* ── 7. PENCARIAN LOKASI ──────────────────────────────────── */

document.getElementById('searchInput').addEventListener('input', function () {
  searchQuery = this.value.toLowerCase().trim();
  renderList();
});


/* ── 8. INISIALISASI AWAL ─────────────────────────────────── */

// Render daftar saat halaman pertama kali dimuat
renderList();
