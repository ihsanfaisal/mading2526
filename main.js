// 1. Impor module yang diperlukan dari firebase dan firestore
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js"
import {
    getFirestore,
    collection,
    addDoc,
    query,
    orderBy,
    onSnapshot,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js"

// 2. Konfigurasi Firebase dengan informasi proyek Anda
const firebaseConfig = {
    apiKey: "AIzaSyAMYR89DaWshLi9Q3DzlOfd6-zERrlk-Dg",
    authDomain: "ic2025-4d32e.firebaseapp.com",
    projectId: "ic2025-4d32e",
    storageBucket: "ic2025-4d32e.firebasestorage.app",
    messagingSenderId: "614606671675",
    appId: "1:614606671675:web:a92cc69855fb3d7568f11e"
}

// 3. Inisialisasi aplikasi Firebase dan Firestore
const app = initializeApp(firebaseConfig)
const db = getFirestore(app)
const madingCollection = collection(db, "mading")

// Fungsi untuk menyimpan pesan ke Firestore
async function simpanPesan() {
    let nama = document.getElementById("nama").value
    let pesan = document.getElementById("pesan").value
    let tombol = document.getElementById("tombol")

    // kalau nama dan pesan tidak kosong
    if (nama && pesan) {
        tombol.disabled = true // nonaktifkan tombol untuk mencegah klik banyak
        tombol.innerText = "Mengirim..."

        // Mengirim pesan ke firestore
        try {
            // Proses mengirim nya yang asli ;)
            await addDoc(madingCollection, {
                nama: nama,
                pesan: pesan,
                waktu: serverTimestamp() // waktu hingga milidetik
            })

            // membersihkan teks input setelah berhasil mengirim
            document.getElementById("nama").value = ""
            document.getElementById("pesan").value = ""
        } catch (error) {
            // menampilkan error di console
            console.log("Gagal mengirim pesan:", error)

            // menampilkan pesan error kepada pengguna
            alert("Gagal mengirim pesan. Periksa internet anda!")
        } finally {
            // mengembalikan tombol ke keadaan semula
            tombol.disabled = false
            tombol.innerText = "Kirim Pesan"
        }
    }
}

// Fungsi untuk menampilkan pesan ke mading
function aktifkanMadingRealtime() {
    // Membuat susunan query terurut berdasarkan waktu terbaru
    const q = query(madingCollection, orderBy("waktu", "desc"))

    // Menghidupkan pendengar otomatis (onSnapshot)
    onSnapshot(q, (snapshot) => {
        let output = ""

        if (snapshot.empty) {
            output = `<p class="loading">Mading kosong. Yuk, ketik sesuatu di atas!</p>`
        } else {
            snapshot.forEach((doc) => {
                let data = doc.data()

                // Mengubah format tanggal/waktu server menjadi jam menit lokal
                let waktuLokal = "Menunggu..."
                if (data.waktu) {
                    waktuLokal = new Date(data.waktu.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                }

                output += `
                    <div class="card-mading">
                        <h5>📌 ${data.nama}</h5>
                        <p>${data.pesan}</p>
                        <small>${waktuLokal}</small>
                    </div>
                `
            })
        }

        // Memasukkan tumpukan komponen kartu ke dalam elemen papan mading di HTML
        document.getElementById("papan").innerHTML = output
    })
}

// Mendaftarkan fungsi ke scope WINDOW agar bisa dipanggil dari HTML
window.simpanPesan = simpanPesan

// Memanggil fungsi untuk mengaktifkan mading realtime saat halaman dimuat
aktifkanMadingRealtime()
