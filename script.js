// Game State
const state = {
    report: {
        r1_score: 0, // out of 4
        r2_choice: '',
        r3_score: 0 // out of 5
    }
};

// Kunci Jawaban
const answers = {
    r1: {
        1: 'Volume',
        2: 'Velocity',
        3: 'Variety',
        4: 'Veracity'
    },
    r3: {
        tj_1: 'vendor',
        tj_2: 'internal',
        tj_3: 'internal',
        tj_4: 'vendor',
        tj_5: 'internal'
    }
};

// Utilities
const showScreen = (screenId) => {
    document.querySelectorAll('.screen').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.screen').forEach(el => el.classList.remove('active'));
    const target = document.getElementById(screenId);
    target.classList.remove('hidden');
    // small reflow
    void target.offsetWidth;
    target.classList.add('active');
    window.scrollTo(0, 0);
};

// Modal Logic
const showModal = (title, bodyHTML, onCloseColor = 'var(--neon-cyan)') => {
    const modal = document.getElementById('feedback-modal');
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-title').style.color = onCloseColor;
    document.getElementById('modal-body').innerHTML = bodyHTML;
    
    // adjust border color
    document.querySelector('.modal-content').style.borderColor = onCloseColor;
    
    modal.classList.remove('hidden');
};

const closeModal = () => {
    document.getElementById('feedback-modal').classList.add('hidden');
    
    // routing logic based on current screen
    const activeScreen = document.querySelector('.screen.active').id;
    if(activeScreen === 'screen-round1') showScreen('screen-round2');
    else if(activeScreen === 'screen-round2') showScreen('screen-round3');
    else if(activeScreen === 'screen-round3') showResultScreen();
};

// ================= INTRO TYPING EFFECT =================
const introText = [
    "LOG ENTRY: 09:00 AM WIB",
    "SYSTEM: Data Warehouse Prod (DW_PROD_091)",
    "...",
    "WARNING: Anomali terdeteksi pada Dashboard Revenue Mingguan.",
    "Laporan masuk: Kampanye Harbolnas memicu lonjakan trafik.",
    "Status tim: PANIK.",
    "...",
    "Memanggil tim analis data...",
    "Koneksi terjalin."
];

let i = 0; let j = 0;
const typeWriter = () => {
    if (i < introText.length) {
        let text = introText[i];
        if (j < text.length) {
            document.getElementById("intro-typing-container").innerHTML += text.charAt(j);
            j++;
            setTimeout(typeWriter, 30);
        } else {
            document.getElementById("intro-typing-container").innerHTML += "<br>";
            i++;
            j = 0;
            setTimeout(typeWriter, 300);
        }
    } else {
        document.getElementById("intro-action").classList.remove('hidden');
    }
};

window.onload = () => {
    setTimeout(typeWriter, 500);
};

const startGame = () => {
    showScreen('screen-round1');
};

// ================= ROUND 1 LOGIC =================
const checkR1Complete = () => {
    const selects = document.querySelectorAll('.r1-select');
    let allFilled = true;
    selects.forEach(s => { if(s.value === "") allFilled = false; });
    
    const reasoning = document.getElementById('r1-reasoning').value.trim();
    if(reasoning.length < 5) allFilled = false;

    document.getElementById('btn-submit-r1').disabled = !allFilled;
};

const submitRound1 = () => {
    let score = 0;
    const items = document.querySelectorAll('.r1-item');
    let feedbackTable = '<table style="width:100%; border-collapse:collapse; margin-top:1rem; font-size:0.9rem;">';
    
    items.forEach(item => {
        const id = item.dataset.id;
        const val = item.querySelector('.r1-select').value;
        const isCorrect = (val === answers.r1[id]);
        if(isCorrect) score++;
        
        feedbackTable += `
            <tr style="border-bottom: 1px solid #333;">
                <td style="padding: 0.5rem 0; color: ${isCorrect ? 'var(--neon-green)' : 'var(--neon-amber)'};">
                    Kasus ${id}: Anda jawab <strong>${val}</strong> 
                    (${isCorrect ? 'CEPAT TEPAT' : 'Seharusnya <strong>' + answers.r1[id] + '</strong>'})
                </td>
            </tr>
        `;
    });
    feedbackTable += '</table>';
    
    state.report.r1_score = score;
    
    const isPerfect = score === 4;
    const title = isPerfect ? "DIAGNOSA AKURAT" : "DIAGNOSA SELESAI DENGAN CATATAN";
    const color = isPerfect ? "var(--neon-green)" : "var(--neon-amber)";
    
    const body = `
        <p>Anda berhasil mengidentifikasi ${score} dari 4 dimensi dengan benar.</p>
        <p class="mt-4"><strong>Insight Sistem:</strong> Veracity (Bug POS lama) adalah ancaman paling berbahaya karena sulit dibersihkan setelah masuk ke Data Warehouse.</p>
        ${feedbackTable}
    `;
    
    showModal(title, body, color);
};

// ================= ROUND 2 LOGIC =================
const selectR2 = (choice) => {
    state.report.r2_choice = choice;
    document.getElementById('btn-submit-r2').disabled = false;
};

const submitRound2 = () => {
    const choice = state.report.r2_choice;
    let title = "";
    let color = "";
    let body = "";

    if(choice === 'A') {
        title = "KEPUTUSAN BERISIKO: DATA KOTOR TEMBUS";
        color = "var(--neon-amber)";
        body = "<p>Anda memilih untuk membypass filter. Akibatnya, data revenue ganda masuk ke DW. CEO melihat angka yang tidak realistis (salah) di dashboard perusahaannya.</p>";
    } else if(choice === 'B') {
        title = "KEPUTUSAN SOLID: INTEGRITAS TERJAGA";
        color = "var(--neon-green)";
        body = "<p>Anda memilih menunda update demi integritas data. CEO mungkin marah karena laporan telat, tapi hal ini jauh lebih baik daripada mengambil keputusan bisnis miliaran rupiah berdasarkan data yang dibanggakan padahal salah.</p>";
    } else if(choice === 'C') {
        title = "KEPUTUSAN PARSIAL: DASHBOARD BIAS";
        color = "var(--neon-amber)";
        body = "<p>Anda melihat solusi tengah dengan memuat sebagian data. Risikonya, tidak semua orang membaca *footnote* bahwa data baru 60%. Ini bisa membuat pimpinan panik mengira penjualan anjlok.</p>";
    }

    body += `<p class="mt-4" style="color:#94a3b8; font-size:0.9rem;"><em>Trade-off antara 'waktu rilis' dan 'kualitas' adalah hal sehari-hari di arsitektur data.</em></p>`;

    showModal(title, body, color);
};

// ================= ROUND 3 LOGIC =================
const checkR3Complete = () => {
    const rows = 5;
    let checkedCount = 0;
    for(let i=1; i<=rows; i++) {
        if(document.querySelector(`input[name="tj_${i}"]:checked`)) {
            checkedCount++;
        }
    }
    document.getElementById('btn-submit-r3').disabled = (checkedCount < rows);
};

const submitRound3 = () => {
    let score = 0;
    const rows = 5;
    
    for(let i=1; i<=rows; i++) {
        const val = document.querySelector(`input[name="tj_${i}"]:checked`).value;
        if(val === answers.r3[`tj_${i}`]) {
            score++;
        }
    }
    
    state.report.r3_score = score;
    
    const title = score === 5 ? "INVESTIGASI TUNTAS" : "INVESTIGASI SELESAI";
    const color = score === 5 ? "var(--neon-green)" : "var(--neon-cyan)";
    
    const body = `
        <p>Skor klasifikasi tanggung jawab: <strong>${score}/5</strong></p>
        <p class="mt-4">Jangan jadikan fitur teknis Data Warehouse Vendor sebagai asuransi kualitas bisnis Anda. Garansi vendor terbatas pada platform (Uptime, Performa Query, Storage), tapi kebenaran bisnis (Validasi, Deduplikasi, Integritas Metrik) tetaplah mutlak di tangan Pipeline internal Anda.</p>
    `;
    
    showModal(title, body, color);
};

// ================= RESULT SCREEN =================
const showResultScreen = () => {
    showScreen('screen-result');
    
    const r1_score = state.report.r1_score;
    const r2_choice = state.report.r2_choice;
    const r3_score = state.report.r3_score;
    
    let html = '';
    
    html += `<div class="report-item ${r1_score === 4 ? 'correct' : 'wrong'}">`;
    html += `Ronde 1 (4V): ${r1_score}/4 Akurat.`;
    html += `</div>`;
    
    html += `<div class="report-item ${r2_choice === 'B' ? 'correct' : 'wrong'}">`;
    html += `Ronde 2 (Pipeline): Anda memilih Opsi ${r2_choice}. <span style="color:#cbd5e1; font-weight:normal;">(${r2_choice === 'B' ? 'Optimal - menjaga integritas' : 'Berisiko - data bias/kotor'})</span>`;
    html += `</div>`;
    
    html += `<div class="report-item ${r3_score === 5 ? 'correct' : 'wrong'}">`;
    html += `Ronde 3 (Vendor vs Internal): ${r3_score}/5 Akurat.`;
    html += `</div>`;
    
    document.getElementById('final-report-content').innerHTML = html;
};
