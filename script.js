// --- ১. ফায়ারবেস সেটআপ ---
const firebaseConfig = {
    apiKey: "AIzaSyAlLSsK7qBtzYeHWxD8WoiFN1aVst4mpWY",
    authDomain: "alumni-information-3eeed.firebaseapp.com",
    databaseURL: "https://alumni-information-3eeed-default-rtdb.firebaseio.com",
    projectId: "alumni-information-3eeed",
    storageBucket: "alumni-information-3eeed.firebasestorage.app",
    messagingSenderId: "150726017715",
    appId: "1:150726017715:web:62a5b6d40765c05eefe6c6",
    measurementId: "G-Y18QZK0NY4"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}
const db = firebase.database();

// --- ২. গ্লোবাল ভ্যারিয়েবল ---
const MASTER_PASSWORD = "RU_ALUMNI_2026";
const ADMIN_UNLOCK_KEY = "ATAUR_ADMIN_99";
let currentAlumniData = null;
let generatedOTP = null;

// --- ৩. লগইন এবং সেশন কন্ট্রোল ---
function checkLogin() {
    const enteredPass = document.getElementById('adminPass').value;
    if (enteredPass === MASTER_PASSWORD) {
        document.getElementById('loginOverlay').classList.add('hidden');
        sessionStorage.setItem('isLoggedIn', 'true');
        showAdminFeatures();
    } else {
        document.getElementById('loginError').classList.remove('hidden');
    }
}

function showAdminFeatures() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) logoutBtn.classList.remove('hidden');
    updateStats();
}

function logout() {
    if (confirm("আপনি কি লগআউট করতে চান?")) {
        sessionStorage.removeItem('isLoggedIn');
        location.reload();
    }
}

window.onload = function () {
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        document.getElementById('loginOverlay').classList.add('hidden');
        showAdminFeatures();
    }
};

// --- ৪. ফর্ম এবং গেস্ট ম্যানেজমেন্ট ---
function toggleEntryForm() {
    const formSection = document.getElementById('dataEntrySection');
    if (formSection.classList.contains('hidden')) {
        formSection.classList.remove('hidden');
        formSection.scrollIntoView({ behavior: 'smooth' });
    } else {
        formSection.classList.add('hidden');
    }
}

function generateGuestFields() {
    const count = document.getElementById('regGuestCount').value;
    const container = document.getElementById('guestFieldsContainer');
    container.innerHTML = "";

    for (let i = 1; i <= count; i++) {
        container.innerHTML += `
            <input type="text" placeholder="গেস্ট ${i}-এর নাম" 
                   class="guest-name-input w-full border-2 p-2 rounded-lg outline-none focus:border-blue-400 mt-2 bg-blue-50" required>
        `;
    }
}

// --- ৫. তথ্য সেভ করা ---
document.addEventListener('DOMContentLoaded', function () {
    // ==========================================
    // ১. তথ্য সেভ এবং আপডেট ফাংশন (Full Function)
    // ==========================================
    const aForm = document.getElementById('alumniForm');

    if (aForm) {
        aForm.onsubmit = function (e) {
            e.preventDefault();

            // ক) ইনপুট ফিল্ড থেকে ভ্যালু সংগ্রহ করা
            const roll = document.getElementById('regRoll').value.trim();
            const name = document.getElementById('regName').value.trim();
            const phone = document.getElementById('regPhone').value.trim();
            const profession = document.getElementById('regProfession').value.trim();
            const session = document.getElementById('regSession').value.trim();
            const email = document.getElementById('regEmail').value.trim();
            const photo = document.getElementById('regPhoto').value.trim();
            const presentAddr = document.getElementById('regPresentAddr').value.trim();
            const permanentAddr = document.getElementById('regPermanentAddr').value.trim();
            const guestCount = parseInt(document.getElementById('regGuestCount').value) || 0;

            // খ) গেস্টদের নাম সংগ্রহ করা
            const guestNames = [];
            const guestInputs = document.querySelectorAll('.guest-name-input');
            guestInputs.forEach(input => {
                if (input.value.trim() !== "") {
                    guestNames.push(input.value.trim());
                }
            });

            // গ) ভ্যালিডেশন
            if (!roll) {
                alert("অনুগ্রহ করে রোল নম্বরটি দিন।");
                return;
            }

            // ঘ) ফায়ারবেসে ডাটা আপডেট/সেভ করা
       // ফায়ারবেসে ডাটা আপডেট/সেভ হওয়ার পরের অংশ
        db.ref('alumni/' + roll).update({
            name: name,
            roll: roll,
            phone: phone,
            profession: profession,
            session: session,
            email: email,
            photoURL: photo || "https://via.placeholder.com/150",
            presentAddress: presentAddr,
            permanentAddress: permanentAddr,
            guestCount: guestCount,
            guests: guestNames
        }).then(() => {
            alert("সাফল্যের সাথে তথ্য সেভ/আপডেট হয়েছে!");

            // ১. ফর্ম রিসেট করা
            resetRegistrationForm();
            
            // ২. ফর্মটি লুকিয়ে ফেলা (Force Hide)
            const formSection = document.getElementById('registrationFormSection');
            const toggleBtn = document.getElementById('toggleBtn');
            
            if (formSection) {
                formSection.style.display = "none"; // সরাসরি ডিসপ্লে অফ করে দেওয়া
            }
            
            if (toggleBtn) {
                toggleBtn.innerHTML = "➕ নতুন তথ্য যোগ করুন"; // বাটনের লেখা আগের মতো করা
            }
            
            // ৩. পরিসংখ্যান আপডেট করা (যদি থাকে)
            if (typeof updateStats === "function") updateStats();
            
        }).catch((error) => {
            console.error("Firebase Save Error:", error);
            alert("সেভ করতে সমস্যা হয়েছে: " + error.message);
        });
        };
    } // aForm চেক শেষ
}); // DOMContentLoaded শেষ (এই লাইনটি আগে মিসিং ছিল)
// ==========================================
// ২. ফর্ম রিসেট করার জন্য হেল্পার ফাংশন
// ==========================================


function resetRegistrationForm() {
    const aForm = document.getElementById('alumniForm');
    const rollInput = document.getElementById('regRoll');
    const guestContainer = document.getElementById('guestFieldsContainer');

    if (aForm) {
        // ১. ফর্ম ক্লিয়ার করা
        aForm.reset();

        // ২. রোল ইনপুট আনলক করা (এডিট মোড থেকে বের হওয়ার জন্য)
        if (rollInput) {
            rollInput.readOnly = false;
            rollInput.classList.remove('bg-gray-200');
        }

        // ৩. গেস্ট ইনপুট ফিল্ডগুলো ডায়নামিকভাবে কমানো
        if (guestContainer) {
            guestContainer.innerHTML = "";
        }
    }

}
// --- ৬. সার্চ এবং প্রোফাইল প্রদর্শন ---
function searchAlumni() {
    const roll = document.getElementById('searchInput').value.trim();
    if (!roll) return alert("রোল দিন!");

    db.ref('alumni/' + roll).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            currentAlumniData = snapshot.val();
            displayProfile(currentAlumniData);
        } else {
            alert("এই রোলের কোনো তথ্য পাওয়া যায়নি!");
            document.getElementById('resultCard').classList.add('hidden');
        }
    });
}

function displayProfile(data) {
    document.getElementById('resultCard').classList.remove('hidden');
    document.getElementById('userName').innerText = data.name;
    document.getElementById('userRoll').innerText = "Roll: " + data.roll;

    // গেস্ট ইনফরমেশন ক্লিন ভাবে দেখানোর জন্য
    let guestInfo = data.guestCount > 0
        ? `<br><span class="text-orange-600 font-bold text-xs">Guests (${data.guestCount}): ${data.guests ? data.guests.join(', ') : 'N/A'}</span>`
        : `<br><span class="text-gray-400 text-xs font-normal">No Guests</span>`;

    document.getElementById('userContact').innerHTML = `Email: ${data.email} | Session: ${data.session || 'N/A'} ${guestInfo}`;
    document.getElementById('alumniPhoto').src = data.photoURL || "https://via.placeholder.com/150";

    const msg = document.getElementById('kitStatusMessage');
    const otpBox = document.getElementById('otpBox');
    const lock = document.getElementById('lockOverlay');

    if (data.isKitCollected) {
        msg.innerHTML = `<span class="text-green-600 bg-green-100 px-4 py-2 rounded-full">✅ KIT COLLECTED</span>`;
        otpBox.classList.add('hidden');
        lock.classList.remove('hidden');
        document.getElementById('adminControl').classList.remove('hidden');
    } else {
        msg.innerHTML = `<span class="text-red-500 bg-red-50 px-4 py-2 rounded-full">❌ NOT COLLECTED</span>`;
        otpBox.classList.remove('hidden');
        lock.classList.add('hidden');
        document.getElementById('adminControl').classList.add('hidden');
    }
}

// --- ৭. ওটিপি এবং কিট কনফার্মেশন ---
function sendOTP() {
    generatedOTP = Math.floor(1000 + Math.random() * 9000);
    alert("আপনার কোড: " + generatedOTP);
    document.getElementById('otpVerificationArea').classList.remove('hidden');
    document.getElementById('sendOtpBtn').classList.add('hidden');
}

function verifyAndLock() {
    const code = document.getElementById('otpInput').value;
    if (code == generatedOTP) {
        db.ref('alumni/' + currentAlumniData.roll).update({
            isKitCollected: true,
            collectedAt: new Date().toLocaleString()
        }).then(() => {
            alert("অভিনন্দন! কিট দেওয়া হয়েছে।");
            searchAlumni();
        });
    } else {
        alert("ভুল কোড!");
    }
}

// --- নতুন আনলক ফাংশন ---
function unlockUser() {
    // এখানে PROMPT এর মাধ্যমে অ্যাডমিন সিক্রেট চাওয়া হচ্ছে
    const secret = prompt("প্রোফাইল আনলক করতে অ্যাডমিন সিক্রেট কি (Secret Key) দিন:");

    if (secret === ADMIN_UNLOCK_KEY) {
        if (confirm("আপনি কি নিশ্চিত যে এই প্রোফাইলটি আনলক করতে চান?")) {

            // ফায়ারবেসে কিট সংগ্রহের তথ্য রিসেট করা
            db.ref('alumni/' + currentAlumniData.roll).update({
                isKitCollected: false,
                collectedAt: null
            }).then(() => {
                alert("সাফল্যের সাথে প্রোফাইলটি আনলক হয়েছে!");

                // প্রোফাইল কার্ডটি রিফ্রেশ করার জন্য আবার সার্চ ফাংশনটি কল করা
                searchAlumni();
            }).catch((error) => {
                alert("এরর: " + error.message);
            });
        }
    } else {
        alert("ভুল সিক্রেট কি!");
    }
}

// --- ৮. পরিসংখ্যান ---
function updateStats() {
    db.ref('alumni').on('value', (snapshot) => {
        let total = 0;
        let collected = 0;
        snapshot.forEach((child) => {
            total++;
            if (child.val().isKitCollected) collected++;
        });
        document.getElementById('totalReg').innerText = total;
        document.getElementById('totalCollected').innerText = collected;
    });
}
function showList(type) {
    const modal = document.getElementById('listModal');
    const content = document.getElementById('modalContent');
    const title = document.getElementById('modalTitle');

    modal.classList.remove('hidden');
    content.innerHTML = "<p class='text-center'>লোডিং...</p>";

    title.innerText = type === 'all' ? "সকল রেজিস্ট্রেশন" : "কিট গ্রহণকারীদের তালিকা";

    db.ref('alumni').once('value').then((snapshot) => {
        let html = `<table class="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr class="bg-gray-100">
                                <th class="p-2 border">রোল</th>
                                <th class="p-2 border">নাম (বিস্তারিত দেখতে ক্লিক করুন)</th>
                                <th class="p-2 border">অবস্থা</th>
                            </tr>
                        </thead>
                        <tbody>`;

        let found = false;
        snapshot.forEach((child) => {
            const data = child.val();
            if (type === 'all' || (type === 'collected' && data.isKitCollected)) {
                found = true;
                const status = data.isKitCollected ? "✅ Collected" : "❌ Pending";

                // এখানে নামের ওপর onclick="viewDetails('${data.roll}')" যোগ করা হয়েছে
                html += `<tr>
                            <td class="p-2 border font-mono">${data.roll}</td>
                            <td class="p-2 border">
                                <button onclick="viewDetails('${data.roll}')" class="text-blue-600 hover:underline font-semibold text-left">
                                    ${data.name}
                                </button>
                            </td>
                            <td class="p-2 border font-bold ${data.isKitCollected ? 'text-green-600' : 'text-red-500'}">${status}</td>
                         </tr>`;
            }
        });

        html += `</tbody></table>`;
        content.innerHTML = found ? html : "<p class='text-center text-gray-500'>কোনো তথ্য পাওয়া যায়নি!</p>";
    });
}

function closeModal() {
    document.getElementById('listModal').classList.add('hidden');
}
function filterList() {
    const input = document.getElementById('listSearchInput').value.toUpperCase();
    const table = document.querySelector('#modalContent table');
    if (!table) return;

    const tr = table.getElementsByTagName('tr');

    for (let i = 1; i < tr.length; i++) {
        const tdRoll = tr[i].getElementsByTagName('td')[0];
        const tdName = tr[i].getElementsByTagName('td')[1];
        if (tdRoll || tdName) {
            const txtValueRoll = tdRoll.textContent || tdRoll.innerText;
            const txtValueName = tdName.textContent || tdName.innerText;
            if (txtValueRoll.toUpperCase().indexOf(input) > -1 || txtValueName.toUpperCase().indexOf(input) > -1) {
                tr[i].style.display = "";
            } else {
                tr[i].style.display = "none";
            }
        }
    }
}
function exportToExcel() {
    // ১. ফায়ারবেস থেকে সব ডেটা একবার টেনে আনা
    db.ref('alumni').once('value').then((snapshot) => {
        if (!snapshot.exists()) {
            return alert("ডাউনলোড করার মতো কোনো তথ্য নেই!");
        }

        const allData = [];
        snapshot.forEach((child) => {
            const val = child.val();

            // ২. এক্সেলের জন্য ডেটা ফরম্যাট করা (সবগুলো কলাম এখানে সাজানো আছে)
            allData.push({
                "Roll Number": val.roll,
                "Full Name": val.name,
                "Mobile Number": val.phone || 'N/A', // আপনার কাঙ্ক্ষিত মোবাইল নম্বর কলাম
                "Session": val.session || 'N/A',
                "Email": val.email || 'N/A',
                "Profession": val.profession || 'N/A',
                "Present Address": val.presentAddress || 'N/A',
                "Permanent Address": val.permanentAddress || 'N/A',
                "Guest Count": val.guestCount || 0,
                "Guest Names": val.guests ? val.guests.join(', ') : 'None',
                "Kit Status": val.isKitCollected ? "Collected" : "Not Collected",
                "Collection Time": val.collectedAt || 'N/A'
            });
        });

        // ৩. SheetJS (xlsx) ব্যবহার করে ওয়ার্কশিট তৈরি করা
        const worksheet = XLSX.utils.json_to_sheet(allData);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Alumni Data");

        // ৪. কলামের প্রস্থ অটো-সেট করার চেষ্টা (অপশনাল কিন্তু সুন্দর দেখায়)
        const wscols = [
            { wch: 12 }, { wch: 25 }, { wch: 15 }, { wch: 10 }, { wch: 25 },
            { wch: 30 }, { wch: 30 }, { wch: 12 }, { wch: 30 }, { wch: 15 }, { wch: 20 }
        ];
        worksheet['!cols'] = wscols;

        // ৫. ফাইল ডাউনলোড
        const fileName = `Alumni_Registration_Full_List.xlsx`;
        XLSX.writeFile(workbook, fileName);

    }).catch((error) => {
        console.error("Export Error:", error);
        alert("এক্সেল ফাইল তৈরি করতে সমস্যা হয়েছে!");
    });

}
// ১. বিস্তারিত তথ্য দেখার ফাংশন (View Details with Cross Button)
function viewDetails(roll) {
    const detailModal = document.getElementById('detailModal');
    const content = document.getElementById('detailCardContent');
    
    // মোডাল দেখানো এবং লোডিং মেসেজ
    if (detailModal) {
        detailModal.classList.remove('hidden');
        detailModal.style.display = 'block'; // নিশ্চিত করার জন্য সরাসরি স্টাইল দেওয়া
    }
    
    content.innerHTML = "<p class='p-10 text-center text-gray-500 font-bold'>তথ্য লোড হচ্ছে...</p>";

    // ফায়ারবেস থেকে তথ্য সংগ্রহ
    db.ref('alumni/' + roll).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();
            
            // গেস্ট লিস্ট সেকশন (যদি থাকে)
            const guestHtml = data.guestCount > 0 
                ? `<div class="mt-3 p-3 bg-orange-50 rounded-lg border border-orange-100">
                    <p class="text-[10px] font-bold text-orange-700 uppercase mb-1">Guests (${data.guestCount})</p>
                    <p class="text-sm text-orange-600">${data.guests ? data.guests.join(', ') : 'N/A'}</p>
                   </div>` 
                : '<div class="mt-3 p-3 bg-gray-50 rounded-lg text-center text-[10px] text-gray-400 font-bold uppercase italic">No Guests</div>';

            // কার্ডের ডিজাইন (ক্রস বাটনসহ)
            content.innerHTML = `
                <div class="relative overflow-hidden rounded-2xl bg-white shadow-2xl">
                    
                    <button onclick="closeDetailModal()" 
                            class="absolute top-3 right-3 z-50 flex items-center justify-center w-8 h-8 bg-black/30 hover:bg-red-500 text-white rounded-full transition-all duration-300 shadow-lg backdrop-blur-sm">
                        <span class="text-lg font-bold">✕</span>
                    </button>

                    <div class="relative h-28 bg-gradient-to-r from-blue-600 to-indigo-700"></div>
                    
                    <div class="px-6 pb-6">
                        <div class="relative -mt-14 mb-4 flex justify-center">
                            <img src="${data.photoURL || 'https://via.placeholder.com/150'}" 
                                 class="w-28 h-28 rounded-2xl border-4 border-white shadow-xl object-cover bg-white">
                        </div>

                        <div class="text-center mb-6">
                            <h3 class="text-2xl font-bold text-gray-800">${data.name}</h3>
                            <p class="text-indigo-600 font-bold text-sm uppercase tracking-wide">
                                Roll: ${data.roll} | Session: ${data.session || 'N/A'}
                            </p>
                        </div>
                        
                        <div class="space-y-3 text-sm text-gray-700">
                            
                            <div class="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition">
                                <span class="text-lg">📞</span>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase">Mobile Number</p>
                                    <p class="font-semibold text-gray-800">${data.phone || 'N/A'}</p>
                                </div>
                            </div>

                            <div class="flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg transition">
                                <span class="text-lg">💼</span>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase">Profession</p>
                                    <p class="font-medium text-gray-800">${data.profession || 'N/A'}</p>
                                </div>
                            </div>

                            <div class="flex items-start gap-3 p-2 hover:bg-gray-50 rounded-lg transition">
                                <span class="text-lg">📍</span>
                                <div>
                                    <p class="text-[10px] text-gray-400 font-bold uppercase">Present Address</p>
                                    <p class="leading-relaxed text-gray-600">${data.presentAddress || 'N/A'}</p>
                                </div>
                            </div>

                            ${guestHtml}

                            <div class="mt-6 flex gap-2">
                                <button onclick="editAlumni('${data.roll}')" class="flex-1 bg-blue-100 text-blue-700 py-2.5 rounded-xl font-bold text-xs hover:bg-blue-200 transition">
                                    📝 তথ্য এডিট করুন
                                </button>
                                ${data.isKitCollected ? `
                                    <button onclick="unlockUser()" class="flex-1 bg-red-100 text-red-600 py-2.5 rounded-xl font-bold text-xs hover:bg-red-200 transition">
                                        🔓 আনলক করুন
                                    </button>
                                ` : ''}
                            </div>

                            <div class="mt-4 pt-4 border-t flex items-center justify-between">
                                <p class="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Kit Status</p>
                                <span class="px-4 py-1 rounded-full text-[10px] font-black tracking-tighter ${data.isKitCollected ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}">
                                    ${data.isKitCollected ? '✅ COLLECTED' : '❌ PENDING'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        } else {
            content.innerHTML = "<p class='p-10 text-center text-red-500 font-bold'>দুঃখিত, কোনো তথ্য পাওয়া যায়নি!</p>";
        }
    }).catch((error) => {
        content.innerHTML = `<p class='p-10 text-center text-red-500'>Error: ${error.message}</p>`;
    });
}

// ২. কার্ড বন্ধ করার ফাংশন
function closeDetailModal() {
    const detailModal = document.getElementById('detailModal');
    if (detailModal) {
        detailModal.classList.add('hidden');
        detailModal.style.display = 'none'; // পপ-আপটি সরিয়ে দিবে
    }
}
// ১. এডিট মোড ওপেন করার ফাংশন
function editAlumni(roll) {
    // ১. ডাটাবেস থেকে ওই রোলের তথ্য আনা
    db.ref('alumni/' + roll).once('value').then((snapshot) => {
        if (snapshot.exists()) {
            const data = snapshot.val();

            // ২. রেজিস্ট্রেশন ফর্মের ফিল্ডগুলোতে ডাটা বসানো
            document.getElementById('regName').value = data.name;
            document.getElementById('regRoll').value = data.roll;
            document.getElementById('regRoll').readOnly = true; // রোল নম্বর এডিট করা যাবে না (এটি Key)
            document.getElementById('regSession').value = data.session;
            document.getElementById('regPhone').value = data.phone;
            document.getElementById('regEmail').value = data.email || "";
            document.getElementById('regProfession').value = data.profession || "";
            document.getElementById('regPhoto').value = data.photo || "";
            document.getElementById('regGuestCount').value = data.guestCount || "0";

            // ৩. রেজিস্ট্রেশন ফর্ম সেকশনটি দেখানো
            const formSection = document.getElementById('dataEntrySection');
            formSection.classList.remove('hidden');
            
            // ৪. স্ক্রল করে ফর্মের কাছে নিয়ে যাওয়া
            formSection.scrollIntoView({ behavior: 'smooth' });
            
            // ডিটেইল মোডালটি খোলা থাকলে বন্ধ করে দেওয়া
            if(typeof closeDetailModal === "function") closeDetailModal();
            if(typeof closeModal === "function") closeModal();
            alert("আপনি এখন " + data.name + "-এর তথ্য এডিট করছেন। এডিট শেষে 'Save' বাটনে ক্লিক করুন।");
        }
    });
}

// ২. এডিট শেষ হলে রোল ইনপুট আবার আনলক করার জন্য (অ্যাডিশনাল)
function resetForm() {
    const rollInput = document.getElementById('regRoll');
    rollInput.readOnly = false;
    rollInput.classList.remove('bg-gray-200');
    document.getElementById('alumniForm').reset();
}
function toggleForm() {
    const formSection = document.getElementById('registrationFormSection');
    if (formSection) {
        if (formSection.classList.contains('hidden')) {
            formSection.classList.remove('hidden');
            formSection.style.display = 'block'; // নিশ্চিত করার জন্য
            formSection.scrollIntoView({ behavior: 'smooth' });
        } else {
            formSection.classList.add('hidden');
            formSection.style.display = 'none';
        }
    } else {
        console.error("registrationFormSection খুঁজে পাওয়া যায়নি!");
    }
}