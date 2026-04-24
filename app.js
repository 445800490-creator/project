// الحصول على العناصر من الصفحة
const emergencyBtn = document.getElementById('emergencyBtn');
const emergencyTypeSection = document.getElementById('emergencyTypeSection');
const successMessage = document.getElementById('successMessage');
const closeBtn = document.getElementById('closeBtn');
const typeButtons = document.querySelectorAll('.type-btn');

// متغيرات لحفظ البيانات
let userLocation = null;
let emergencyType = null;

// عند الضغط على زر الطوارئ الرئيسي
emergencyBtn.addEventListener('click', function() {
    // إخفاء الزر وإظهار اختيار النوع
    emergencyBtn.style.display = 'none';
    emergencyTypeSection.classList.remove('hidden');
    
    // طلب الموقع من المستخدم
    getLocation();
});

// عند اختيار نوع الطوارئ
typeButtons.forEach(button => {
    button.addEventListener('click', function() {
        emergencyType = this.getAttribute('data-type');
        
        // إرسال البلاغ
        sendEmergency();
    });
});

// دالة الحصول على الموقع
function getLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            function(position) {
                userLocation = {
                    lat: position.coords.latitude,
                    lng: position.coords.longitude
                };
                console.log('تم تحديد الموقع:', userLocation);
            },
            function(error) {
                console.error('خطأ في تحديد الموقع:', error);
                // استخدام موقع افتراضي للتجربة
                userLocation = {
                    lat: 24.7136,
                    lng: 46.6753
                };
            }
        );
    } else {
        alert('متصفحك لا يدعم تحديد الموقع');
    }
}

// دالة إرسال البلاغ
function sendEmergency() {
    // بيانات البلاغ
    const emergencyData = {
        type: emergencyType,
        location: userLocation,
        timestamp: new Date().toISOString(),
        status: 'active'
    };
    
    console.log('تم إرسال البلاغ:', emergencyData);
    
    // هنا بنضيف لاحقاً: إرسال للخادم/Firebase
    // الحين فقط نعرض رسالة النجاح
    
    // إخفاء قسم الاختيار
    emergencyTypeSection.classList.add('hidden');
    
    // إظهار رسالة النجاح
    successMessage.classList.remove('hidden');
}

// عند الضغط على زر الإغلاق
closeBtn.addEventListener('click', function() {
    // إخفاء رسالة النجاح
    successMessage.classList.add('hidden');
    
    // إظهار الزر الرئيسي مرة أخرى
    emergencyBtn.style.display = 'flex';
    
    // إعادة تعيين البيانات
    emergencyType = null;
});

// تسجيل Service Worker للـ PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', function() {
        navigator.serviceWorker.register('/sw.js')
            .then(function(registration) {
                console.log('Service Worker مسجل بنجاح');
            })
            .catch(function(error) {
                console.log('فشل تسجيل Service Worker:', error);
            });
    });
}