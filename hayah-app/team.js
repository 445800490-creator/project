// عناصر الصفحة
const emergenciesList = document.getElementById('emergenciesList');
const activeCount = document.getElementById('activeCount');
const totalCount = document.getElementById('totalCount');
const refreshBtn = document.getElementById('refreshBtn');

// متغيرات
let emergencies = [];

// تحميل البلاغات عند فتح الصفحة
loadEmergencies();

// عند الضغط على زر التحديث
refreshBtn.addEventListener('click', loadEmergencies);

// دالة تحميل البلاغات من Firebase
async function loadEmergencies() {
    try {
        console.log('جاري تحميل البلاغات...');
        
        // جلب البلاغات النشطة فقط
        const snapshot = await db.collection('emergencies')
            .where('status', '==', 'active')
            .orderBy('timestamp', 'desc')
            .get();
        
        emergencies = [];
        
        snapshot.forEach(doc => {
            emergencies.push({
                id: doc.id,
                ...doc.data()
            });
        });
        
        console.log('✅ تم تحميل', emergencies.length, 'بلاغ');
        
        // عرض البلاغات
        displayEmergencies();
        updateStats();
        
    } catch (error) {
        console.error('❌ خطأ في تحميل البلاغات:', error);
        
        // إذا كان الخطأ بسبب عدم وجود Index
        if (error.code === 'failed-precondition') {
            console.log('⚠️ جاري إنشاء Index...');
            alert('يرجى الانتظار دقيقة، Firebase يجهز قاعدة البيانات...');
        }
    }
}

// دالة عرض البلاغات
function displayEmergencies() {
    if (emergencies.length === 0) {
        emergenciesList.innerHTML = `
            <div class="empty-state">
                <p>لا توجد بلاغات نشطة في الوقت الحالي</p>
            </div>
        `;
        return;
    }
    
    emergenciesList.innerHTML = '';
    
    emergencies.forEach(emergency => {
        const card = createEmergencyCard(emergency);
        emergenciesList.appendChild(card);
    });
}

// دالة إنشاء كارت البلاغ
function createEmergencyCard(emergency) {
    const card = document.createElement('div');
    card.className = 'emergency-card';
    
    const icon = getEmergencyIcon(emergency.type);
    const description = emergency.description || 'طوارئ';
    const time = formatTime(emergency.timestamp);
    const locationText = emergency.location 
        ? `📍 ${emergency.location.lat.toFixed(4)}, ${emergency.location.lng.toFixed(4)}`
        : '📍 الموقع غير متوفر';
    
    card.innerHTML = `
        <div class="emergency-icon">${icon}</div>
        <div class="emergency-info">
            <div class="emergency-type">${description}</div>
            <div class="emergency-time">⏰ ${time}</div>
            <div class="emergency-location">${locationText}</div>
        </div>
        <div class="emergency-actions">
            <button class="action-btn view-map-btn" onclick="viewOnMap('${emergency.id}', ${emergency.location?.lat}, ${emergency.location?.lng})">
                🗺️ عرض على الخريطة
            </button>
            <button class="action-btn resolve-btn" onclick="resolveEmergency('${emergency.id}')">
                ✅ تم الحل
            </button>
        </div>
    `;
    
    return card;
}

// دالة الحصول على أيقونة حسب النوع
function getEmergencyIcon(type) {
    const icons = {
        'fire': '🔥',
        'medical': '🏥',
        'accident': '⚠️',
        'other': '📢'
    };
    return icons[type] || '🚨';
}

// دالة تنسيق الوقت
function formatTime(timestamp) {
    if (!timestamp) return 'غير معروف';
    
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000); // بالثواني
    
    if (diff < 60) return 'الآن';
    if (diff < 3600) return `قبل ${Math.floor(diff / 60)} دقيقة`;
    if (diff < 86400) return `قبل ${Math.floor(diff / 3600)} ساعة`;
    return date.toLocaleString('ar-SA');
}

// دالة تحديث الإحصائيات
function updateStats() {
    activeCount.textContent = emergencies.length;
    
    // حساب إجمالي البلاغات
    db.collection('emergencies').get().then(snapshot => {
        totalCount.textContent = snapshot.size;
    });
}

// دالة عرض الموقع على الخريطة
function viewOnMap(id, lat, lng) {
    if (!lat || !lng) {
        alert('الموقع غير متوفر لهذا البلاغ');
        return;
    }
    
    // فتح Google Maps
    const url = `https://www.google.com/maps?q=${lat},${lng}`;
    window.open(url, '_blank');
}

// دالة حل البلاغ
async function resolveEmergency(id) {
    const confirm = window.confirm('هل أنت متأكد من حل هذا البلاغ؟');
    
    if (confirm) {
        try {
            await db.collection('emergencies').doc(id).update({
                status: 'resolved',
                resolvedAt: new Date()
            });
            
            console.log('✅ تم حل البلاغ:', id);
            
            // إعادة تحميل البلاغات
            loadEmergencies();
            
        } catch (error) {
            console.error('❌ خطأ في حل البلاغ:', error);
            alert('حدث خطأ، حاول مرة أخرى');
        }
    }
}

// تحديث تلقائي كل 10 ثواني
setInterval(loadEmergencies, 10000);
