const defaults = [
    { id: 1, type: "araba", title: "İstanbul Gece Drifti", price: 500, city: "İstanbul", date: "12 Temmuz 2026", image: "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800" },
    { id: 2, type: "motosiklet", title: "Ege Motor Festivali", price: 350, city: "İzmir", date: "24 Ağustos 2026", image: "https://sbkmotor.com.tr/dimg/blog/65997cdcaf632.jpg" }
];

let customEvents = JSON.parse(localStorage.getItem('userAddedEvents')) || [];
let allEvents = [...defaults, ...customEvents];
let tempCity = "";
let currentEventForMap = "";

document.addEventListener('DOMContentLoaded', () => {
    renderEvents(allEvents);
    updateUserUI();
});

function renderEvents(list) {
    const box = document.getElementById('event-list');
    if(!box) return;
    box.innerHTML = list.map(ev => `
        <div class="bg-zinc-900 border border-zinc-800 p-3 rounded-3xl hover:border-orange-600 transition">
            <img src="${ev.image}" class="w-full h-44 object-cover rounded-2xl mb-4">
            <div class="text-center">
                <span class="text-[9px] text-orange-500 font-bold uppercase">📍 ${ev.city}</span>
                <h3 class="text-lg font-black uppercase truncate my-2 italic">${ev.title}</h3>
                <button onclick="openDetail(${ev.id})" class="w-full bg-white text-black font-bold py-2.5 rounded-lg text-[10px] uppercase">Detayları Gör</button>
            </div>
        </div>
    `).join('');
}

function openDetail(id) {
    const ev = allEvents.find(e => e.id == id);
    if(!ev) return;

    currentEventForMap = ev.city; // Harita linki için şehri sakla
    document.getElementById('modal-title').innerText = ev.title;
    document.getElementById('modal-location').innerText = ev.city;
    document.getElementById('modal-date').innerText = ev.date;
    document.getElementById('modal-price').innerText = ev.price;
    document.getElementById('modal-img').src = ev.image;

    // SATIN ALMA BUTONUNU AKTİF ET
    const buyBtn = document.getElementById('modal-buy-btn');
    buyBtn.onclick = () => processPurchase(ev);

    document.getElementById('event-modal').classList.remove('hidden');
}

// GOOGLE HARİTA FONKSİYONU
function openGoogleMap() {
    if(currentEventForMap) {
        window.open(`https://www.google.com/maps/search/${currentEventForMap}+yarış+pisti`, '_blank');
    }
}

function processPurchase(ev) {
    let user = JSON.parse(localStorage.getItem('user'));
    let allUsers = JSON.parse(localStorage.getItem('registeredUsers')) || [];

    if(!user) { alert("Önce giriş yapmalısın!"); window.location.href="giris1.html"; return; }
    if(user.balance < ev.price) return alert("Bakiye yetersiz!");

    user.balance -= ev.price;
    user.tickets = user.tickets || [];
    user.tickets.push({
        title: ev.title, price: ev.price, date: ev.date, location: ev.city,
        kod: 'RP-' + Math.floor(1000 + Math.random() * 8999)
    });

    const idx = allUsers.findIndex(u => u.username === user.username);
    if(idx !== -1) allUsers[idx] = user;

    localStorage.setItem('user', JSON.stringify(user));
    localStorage.setItem('registeredUsers', JSON.stringify(allUsers));

    alert("Bilet alındı! Keyifli sürüşler.");
    location.reload();
}

// ETKİNLİK EKLEME
function openMapModal() { document.getElementById('map-modal').classList.remove('hidden'); }
function setCity(c) {
    tempCity = c;
    document.getElementById('selected-city-label').innerText = "SEÇİLDİ: " + c.toUpperCase();
    document.getElementById('map-modal').classList.add('hidden');
}

function addNewEvent() {
    const t = document.getElementById('new-title').value;
    const p = document.getElementById('new-price').value;
    const d = document.getElementById('new-date').value;
    const type = document.getElementById('new-type').value;

    if(!t || !p || !tempCity) return alert("Boş alan bırakma!");

    const newEv = { id: Date.now(), type, title: t, price: Number(p), city: tempCity, date: d, 
        image: type === "araba" ? "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800" : "https://sbkmotor.com.tr/dimg/blog/65997cdcaf632.jpg" 
    };

    customEvents.push(newEv);
    localStorage.setItem('userAddedEvents', JSON.stringify(customEvents));
    location.reload();
}

function updateUserUI() {
    const area = document.getElementById('auth-check');
    const u = JSON.parse(localStorage.getItem('user'));
    if(!u) {
        area.innerHTML = `<button onclick="window.location.href='giris1.html'" class="bg-orange-600 px-5 py-2 rounded-full font-bold text-[10px]">GİRİŞ YAP</button>`;
        return;
    }
    area.innerHTML = `
        <div class="relative group flex items-center gap-3 cursor-pointer">
            <div class="text-right"><p class="text-xs font-black text-orange-500">${u.balance} TL</p></div>
            <div class="w-10 h-10 bg-orange-600 rounded-full flex items-center justify-center border-2 border-white">${u.username[0].toUpperCase()}</div>
            <div class="absolute right-0 top-full pt-2 w-48 hidden group-hover:block z-50">
                <div class="bg-zinc-900 border border-zinc-800 rounded-xl p-2">
                    <a href="profil.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic uppercase">🎫 Biletlerim</a>
                    <a href="ayarlar.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic uppercase">⚙️ Ayarlar</a>
                    <a href="bakiye.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic text-green-500 uppercase">💰 Bakiye Yükle</a>
                    <button onclick="localStorage.removeItem('user'); location.reload();" class="w-full p-3 text-red-500 text-[10px] font-bold uppercase italic">Çıkış</button>
                </div>
            </div>
        </div>`;
}

function closeModal() { document.getElementById('event-modal').classList.add('hidden'); }
function openDetail(id) {
    const ev = allEvents.find(e => e.id == id);
    if(!ev) return;

    currentEventForMap = ev.city;
    document.getElementById('modal-title').innerText = ev.title;
    document.getElementById('modal-location').innerText = ev.city;
    document.getElementById('modal-date').innerText = ev.date;
    document.getElementById('modal-price').innerText = ev.price;
    document.getElementById('modal-img').src = ev.image;

    // BAKİYE İLE ÖDE BUTONU
    const buyBtn = document.getElementById('modal-buy-btn');
    buyBtn.onclick = () => processPurchase(ev);

    // KART İLE ÖDE BUTONU (Düzeltilen Kısım: Bilgileri URL'ye ekliyoruz)
    const cardPayBtn = document.querySelector('a[href="odeme.html"]');
    if(cardPayBtn) {
        cardPayBtn.href = `odeme.html?title=${encodeURIComponent(ev.title)}&price=${ev.price}&date=${encodeURIComponent(ev.date)}`;
    }

    document.getElementById('event-modal').classList.remove('hidden');
}
function updateUserUI() {
    const area = document.getElementById('auth-check');
    const u = JSON.parse(localStorage.getItem('user'));
    
    if(!u) {
        area.innerHTML = `<button onclick="window.location.href='giris1.html'" class="bg-orange-600 px-5 py-2 rounded-full font-bold text-[10px]">GİRİŞ YAP</button>`;
        return;
    }

    // Profil resmi kontrolü (u.avatar veya u.profilePic hangisini kullanıyorsan)
    const userPhoto = u.avatar || u.profilePic || null;
    
    const avatarHTML = userPhoto 
        ? `<img src="${userPhoto}" class="w-full h-full object-cover rounded-full border border-zinc-700">`
        : `<span class="text-xs font-bold text-white">${u.username[0].toUpperCase()}</span>`;

    area.innerHTML = `
        <div class="relative group flex items-center gap-3 cursor-pointer">
            <div class="text-right hidden sm:block">
                <p class="text-[8px] text-zinc-500 font-bold uppercase tracking-tighter">Hoş Geldin</p>
                <p class="text-xs font-black text-orange-500">${u.balance} TL</p>
            </div>
            
            <div class="w-10 h-10 bg-zinc-800 rounded-full flex items-center justify-center border-2 border-orange-600 overflow-hidden shadow-lg shadow-orange-900/20">
                ${avatarHTML}
            </div>

            <div class="absolute right-0 top-full pt-2 w-48 hidden group-hover:block z-[100]">
                <div class="bg-zinc-900 border border-zinc-800 rounded-2xl p-2 shadow-2xl">
                    <a href="profil.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic uppercase text-white text-center">🎫 Biletlerim</a>
                    <a href="ayarlar.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic uppercase text-white text-center">⚙️ Ayarlar</a>
                    <a href="bakiye.html" class="block p-3 hover:bg-zinc-800 text-[10px] font-bold border-b border-zinc-800 italic text-green-500 uppercase text-center">💰 Bakiye Yükle</a>
                    <button onclick="logoutUser()" class="w-full text-center p-3 text-red-500 text-[10px] font-bold uppercase italic hover:bg-red-500/10 rounded-xl transition">🚪 Çıkış Yap</button>
                </div>
            </div>
        </div>`;
}

function logoutUser() {
    localStorage.removeItem('user');
    window.location.href = "index.html";
}