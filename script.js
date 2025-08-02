// Gemini API Anahtarı
// NOT: Bu API anahtarı sadece geliştirme amaçlıdır. Gerçek bir uygulamada API anahtarını
// güvenli bir şekilde saklamanız ve istemci tarafında açık bir şekilde göstermemeniz önerilir.
const API_KEY = 'AIzaSyBPBGI3Bq2OQpeNqHYYGk5LgJkMyxVboFk';

// API anahtarının geçerliliğini kontrol et
async function checkApiKeyValidity() {
    try {
        console.log('API anahtarı kontrolü başlatılıyor...');
        
        // API anahtarının geçerliliğini kontrol etmek için modelleri listele
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`);
        
        console.log('API yanıtı alındı:', response.status, response.statusText);
        
        if (!response.ok) {
            console.error('API anahtarı geçersiz:', response.status, response.statusText);
            return false;
        }
        
        const responseText = await response.text();
        console.log('API yanıtı (ham):', responseText);
        
        try {
            const data = JSON.parse(responseText);
            console.log('Kullanılabilir modeller:', data);
            
            // Modelleri kontrol et
            if (data.models && data.models.length > 0) {
                console.log('Kullanılabilir model sayısı:', data.models.length);
                
                // Kullanılacak modellerin varlığını kontrol et
                const availableModels = data.models.map(model => model.name);
                console.log('Mevcut modeller:', availableModels);
                
                const requiredModels = ['gemini-1.5-flash', 'gemini-1.0-pro', 'gemini-pro'];
                const foundModels = requiredModels.filter(model => 
                    availableModels.some(availableModel => availableModel.includes(model)));
                
                console.log('Bulunan modeller:', foundModels);
                
                if (foundModels.length > 0) {
                    console.log('En az bir model bulundu, API anahtarı geçerli.');
                    return true;
                } else {
                    console.warn('Gerekli modeller bulunamadı.');
                    return false;
                }
            } else {
                console.warn('Kullanılabilir model bulunamadı.');
                return false;
            }
        } catch (parseError) {
            console.error('API yanıtı JSON olarak ayrıştırılamadı:', parseError);
            return false;
        }
    } catch (error) {
        console.error('API anahtarı kontrolü sırasında hata:', error);
        return false;
    }
}

// DOM Elementleri
const birthDataForm = document.getElementById('birthDataForm');
const resultSection = document.getElementById('resultSection');
const loader = document.getElementById('loader');
const chartContainer = document.getElementById('chartContainer');
const personalityAnalysis = document.getElementById('personalityAnalysis');
const houseAnalysis = document.getElementById('houseAnalysis');
const monthlyPredictions = document.getElementById('monthlyPredictions');
const zodiacWheel = document.getElementById('zodiacWheel');
const chartInfo = document.getElementById('chartInfo');
const analysisContent = document.getElementById('analysisContent');
const houseContent = document.getElementById('houseContent');
const predictionContent = document.getElementById('predictionContent');

// Burç bilgileri
const zodiacSigns = [
    { name: 'Koç', symbol: '♈', element: 'Ateş', ruling: 'Mars', dates: '21 Mart - 19 Nisan', color: '#FF5733' },
    { name: 'Boğa', symbol: '♉', element: 'Toprak', ruling: 'Venüs', dates: '20 Nisan - 20 Mayıs', color: '#77DD77' },
    { name: 'İkizler', symbol: '♊', element: 'Hava', ruling: 'Merkür', dates: '21 Mayıs - 20 Haziran', color: '#FFD700' },
    { name: 'Yengeç', symbol: '♋', element: 'Su', ruling: 'Ay', dates: '21 Haziran - 22 Temmuz', color: '#AEC6CF' },
    { name: 'Aslan', symbol: '♌', element: 'Ateş', ruling: 'Güneş', dates: '23 Temmuz - 22 Ağustos', color: '#FF7F50' },
    { name: 'Başak', symbol: '♍', element: 'Toprak', ruling: 'Merkür', dates: '23 Ağustos - 22 Eylül', color: '#9FE2BF' },
    { name: 'Terazi', symbol: '♎', element: 'Hava', ruling: 'Venüs', dates: '23 Eylül - 22 Ekim', color: '#DFFF00' },
    { name: 'Akrep', symbol: '♏', element: 'Su', ruling: 'Mars/Plüton', dates: '23 Ekim - 21 Kasım', color: '#800080' },
    { name: 'Yay', symbol: '♐', element: 'Ateş', ruling: 'Jüpiter', dates: '22 Kasım - 21 Aralık', color: '#FF00FF' },
    { name: 'Oğlak', symbol: '♑', element: 'Toprak', ruling: 'Satürn', dates: '22 Aralık - 19 Ocak', color: '#40E0D0' },
    { name: 'Kova', symbol: '♒', element: 'Hava', ruling: 'Satürn/Uranüs', dates: '20 Ocak - 18 Şubat', color: '#6495ED' },
    { name: 'Balık', symbol: '♓', element: 'Su', ruling: 'Jüpiter/Neptün', dates: '19 Şubat - 20 Mart', color: '#DE3163' }
];

// Astrolojik Evler
const astrologicalHouses = [
    { number: 1, name: 'Yükselen Burç', area: 'Kişilik ve Dış Görünüş', description: 'Kişiliğinizi, dış görünüşünüzü ve ilk izleniminizi temsil eder.' },
    { number: 2, name: 'Maddi Değerler', area: 'Maddi Kazanç ve Değerler', description: 'Maddi kazancınızı, değerlerinizi ve sahip olduklarınızı simgeler.' },
    { number: 3, name: 'İletişim', area: 'İletişim ve Yakın Çevre', description: 'İletişim şeklinizi, yakın çevrenizle ilişkilerinizi ve günlük seyahatlerinizi kapsar.' },
    { number: 4, name: 'Aile ve İç Dünya', area: 'Aile Hayatı ve İç Dünya', description: 'Aile hayatınızı, iç dünyanızı ve kökenlerinizi temsil eder.' },
    { number: 5, name: 'Aşk ve Yaratıcılık', area: 'Aşk, Yaratıcılık ve Hobiler', description: 'Aşk hayatınızı, yaratıcılığınızı, hobilerinizi ve çocuklarla ilişkinizi simgeler.' },
    { number: 6, name: 'Çalışma ve Sağlık', area: 'Çalışma Hayatı ve Günlük Rutinler', description: 'Çalışma hayatınızı, günlük rutinlerinizi ve sağlığınızı kapsar.' },
    { number: 7, name: 'Evlilik ve Ortaklık', area: 'Evlilik ve Ortaklık İlişkileri', description: 'Evlilik, ortaklık ilişkilerinizi ve açık düşmanlarınızı temsil eder.' },
    { number: 8, name: 'Dönüşüm', area: 'Dönüşüm, Ortak Kazançlar ve Gizli Konular', description: 'Dönüşümünüzü, ortak kazançları, mirası ve gizli konuları simgeler.' },
    { number: 9, name: 'Seyahatler ve İnançlar', area: 'Seyahatler, Yüksek Eğitim ve İnançlar', description: 'Uzun seyahatlerinizi, yüksek eğitiminizi, inançlarınızı ve felsefenizi kapsar.' },
    { number: 10, name: 'Kariyer', area: 'Kariyer, Toplumsal Yer ve Hedefler', description: 'Kariyerinizi, toplumdaki yerinizi, hedeflerinizi ve otoriteyle ilişkinizi temsil eder.' },
    { number: 11, name: 'Sosyal Çevre', area: 'Sosyal Çevre ve Hayaller', description: 'Sosyal çevrenizi, arkadaşlarınızı, hayallerinizi ve gelecek planlarınızı simgeler.' },
    { number: 12, name: 'Bilinçaltı', area: 'Bilinçaltı, Gizli Korkular ve Ruhsal Dünya', description: 'Bilinçaltınızı, gizli korkularınızı, ruhsal dünyanızı ve gizli düşmanlarınızı kapsar.' }
];

// Gezegenler
const planets = [
    { name: 'Güneş', symbol: '☉', meaning: 'Ego, kimlik, yaşam enerjisi' },
    { name: 'Ay', symbol: '☽', meaning: 'Duygular, iç dünya, anne' },
    { name: 'Merkür', symbol: '☿', meaning: 'İletişim, düşünce, öğrenme' },
    { name: 'Venüs', symbol: '♀', meaning: 'Aşk, güzellik, sanat' },
    { name: 'Mars', symbol: '♂', meaning: 'Enerji, savaş, tutku' },
    { name: 'Jüpiter', symbol: '♃', meaning: 'Şans, genişleme, bilgelik' },
    { name: 'Satürn', symbol: '♄', meaning: 'Disiplin, sorumluluk, sınırlar' }
];

// Aylık burç yorumları kategorileri
const predictionCategories = [
    { name: 'Aşk ve İlişkiler', icon: '💕', key: 'love' },
    { name: 'Kariyer ve İş', icon: '💼', key: 'career' },
    { name: 'Sağlık ve Enerji', icon: '🌟', key: 'health' },
    { name: 'Para ve Finans', icon: '💰', key: 'money' },
    { name: 'Sosyal Hayat', icon: '👥', key: 'social' },
    { name: 'Kişisel Gelişim', icon: '🚀', key: 'personal' }
];

// Aylık yorumlar şablonları
const monthlyPredictionTemplates = {
    love: [
        "Aşk hayatında önemli gelişmeler yaşayacaksın. Özellikle ayın {week} haftasında, ilişkilerinde daha dikkatli olman gerekebilir.",
        "Romantik anlamda heyecan verici bir dönem seni bekliyor! {date} tarihinde beklenmedik bir karşılaşma hayatını değiştirebilir.",
        "İlişkilerinde ufak tefek bozulmalar yaşayabilirsin fakat bu durum daha güçlü ve sağlıklı bir ilişki ile sonuçlanacak.",
        "Venüs'ün etkisiyle aşk hayatında büyülü anlar yaşayacaksın. Özellikle {week} haftası çok özel olacak!",
        "Mevcut ilişkinde derinleşme zamanı. Partnerinle daha samimi ve anlamlı konuşmalar yapacaksın."
    ],
    career: [
        "{date} tarihinde burç yorumlarına göre kariyerinde yükseliş veya beklenmedik fırsatlar yakalayacaksın.",
        "İş hayatında yeni projeler ve sorumluluklar seni bekliyor. Yeteneklerini gösterme zamanı!",
        "Kariyer hedeflerinde önemli adımlar atacaksın. Özellikle {week} haftası çok verimli geçecek.",
        "İş yerinde yeni ortaklıklar ve işbirlikleri kurma fırsatı yakalayacaksın.",
        "Profesyonel hayatında cesur kararlar alman gerekebilir. Sonuçları çok olumlu olacak!"
    ],
    health: [
        "Sağlık konusunda gelecek ay enerjin yükselecek, ancak ay ortasına doğru biraz daha dikkatli olman gerekebilir.",
        "Fiziksel ve mental enerjin dorukta olacak. Yeni bir spor dalına başlamak için ideal zaman!",
        "Beslenme alışkanlıklarını gözden geçirme zamanı. Vücudun sana teşekkür edecek.",
        "Stres seviyeni düşürmek için meditasyon veya yoga deneyebilirsin. Çok faydasını göreceksin.",
        "Uyku düzenine dikkat et. Kaliteli dinlenme bu ay çok önemli olacak."
    ],
    money: [
        "Gelecek ay maddi açıdan küçük kayıplar yaşayabilirsin ama endişelenme, kısa süre içinde bu durumu toparlayacaksın.",
        "Finansal konularda akıllı yatırımlar yapma zamanı. Araştırmanı iyi yap!",
        "Beklenmedik bir gelir kapısı açılabilir. Fırsatları kaçırma!",
        "Bütçe planlaması yapman gereken bir dönem. Harcamalarını kontrol altında tut.",
        "Maddi konularda sabırlı ol. {date} tarihinden sonra işler düzelmeye başlayacak."
    ],
    social: [
        "Arkadaşlıklarında bazı gerginlikler olabilir, çevrendeki insanlara karşı dikkatli olmalı ve ilişkilerini gözden geçirmelisin.",
        "Sosyal çevren genişleyecek. Yeni ve ilginç insanlarla tanışacaksın.",
        "Eski arkadaşlarınla yeniden bağlantı kurma zamanı. Güzel anılar canlanacak.",
        "Grup aktivitelerine katılmak seni mutlu edecek. Yeni hobiler keşfedebilirsin.",
        "Sosyal medyada dikkatli ol. Paylaşımlarında daha seçici olman iyi olur."
    ],
    personal: [
        "Kişisel gelişim konusunda önemli adımlar atacaksın. Kendini keşfetme yolculuğu başlıyor!",
        "İç sesinle daha çok bağlantı kuracaksın. Meditasyon ve düşünme zamanları çok değerli olacak.",
        "Yeni yeteneklerini keşfetme zamanı. Sanatsal aktiviteler seni çok mutlu edecek.",
        "Geçmişle barışma ve geleceğe odaklanma dönemi. Çok güçlü hissedeceksin.",
        "Özgüveninle ilgili önemli gelişmeler yaşayacaksın. Kendine daha çok inanacaksın."
    ]
};

// Gezegenlerin ev konumlarını hesaplama (basitleştirilmiş)
function calculatePlanetaryHouses(birthdate, birthtime) {
    const date = new Date(birthdate + 'T' + (birthtime || '12:00'));
    const dayOfYear = Math.floor((date - new Date(date.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    const hour = date.getHours();
    
    // Basitleştirilmiş hesaplama - gerçek astrolojide çok daha karmaşık hesaplamalar gerekir
    const planetaryHouses = {};
    
    planets.forEach((planet, index) => {
        // Her gezegen için farklı bir hesaplama yöntemi
        let houseNumber;
        
        switch(planet.name) {
            case 'Güneş':
                houseNumber = ((dayOfYear + index * 30) % 12) + 1;
                break;
            case 'Ay':
                houseNumber = ((dayOfYear * 2 + hour + index * 25) % 12) + 1;
                break;
            case 'Merkür':
                houseNumber = ((dayOfYear + hour * 2 + index * 35) % 12) + 1;
                break;
            case 'Venüs':
                houseNumber = ((dayOfYear * 1.5 + hour + index * 40) % 12) + 1;
                break;
            case 'Mars':
                houseNumber = ((dayOfYear + hour * 3 + index * 45) % 12) + 1;
                break;
            case 'Jüpiter':
                houseNumber = ((dayOfYear * 0.8 + hour + index * 50) % 12) + 1;
                break;
            case 'Satürn':
                houseNumber = ((dayOfYear * 0.6 + hour + index * 55) % 12) + 1;
                break;
            default:
                houseNumber = ((dayOfYear + index * 30) % 12) + 1;
        }
        
        planetaryHouses[planet.name] = Math.floor(houseNumber);
    });
    
    return planetaryHouses;
}

// Ev analizini oluşturma
function generateHouseAnalysis(planetaryHouses, zodiacSign) {
    let analysis = '';
    
    Object.entries(planetaryHouses).forEach(([planetName, houseNumber]) => {
        const planet = planets.find(p => p.name === planetName);
        const house = astrologicalHouses.find(h => h.number === houseNumber);
        
        if (planet && house) {
            analysis += `**${planet.name} ${planet.symbol} - ${houseNumber}. Ev (${house.name})**\n`;
            analysis += `${planet.meaning} enerjiniz ${house.area.toLowerCase()} alanında etkili. `;
            analysis += `${house.description}\n\n`;
        }
    });
    
    return analysis;
}

// Ev analizini görüntüleme
function displayHouseAnalysis(planetaryHouses) {
    let htmlContent = '<div class="house-grid">';
    
    Object.entries(planetaryHouses).forEach(([planetName, houseNumber]) => {
        const planet = planets.find(p => p.name === planetName);
        const house = astrologicalHouses.find(h => h.number === houseNumber);
        
        if (planet && house) {
            htmlContent += `
                <div class="house-item">
                    <div class="planet-info">
                        <span class="planet-symbol">${planet.symbol}</span>
                        <span class="planet-name">${planet.name}</span>
                    </div>
                    <div class="house-info">
                        <span class="house-number">${houseNumber}. Ev</span>
                        <span class="house-name">${house.name}</span>
                    </div>
                    <div class="house-description">
                        <p><strong>${house.area}:</strong> ${house.description}</p>
                        <p class="planet-meaning"><em>${planet.meaning}</em> enerjiniz bu alanda etkili.</p>
                    </div>
                </div>
            `;
        }
    });
    
    htmlContent += '</div>';
    houseContent.innerHTML = htmlContent;
}

// Form gönderildiğinde
birthDataForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    // Form verilerini al
    const name = document.getElementById('name').value;
    const birthdate = document.getElementById('birthdate').value;
    const birthtime = document.getElementById('birthtime').value;
    const birthplace = document.getElementById('birthplace').value;
    
    // Yükleme ekranını göster
    resultSection.style.display = 'block';
    loader.style.display = 'block';
    chartContainer.style.display = 'none';
    houseAnalysis.style.display = 'none';
    personalityAnalysis.style.display = 'none';
    monthlyPredictions.style.display = 'none';
    
    try {
        // Önce API anahtarının geçerliliğini kontrol et
        const isApiKeyValid = await checkApiKeyValidity();
        
        if (!isApiKeyValid) {
            throw new Error('API anahtarı geçersiz veya API hizmeti şu anda kullanılamıyor. Lütfen API anahtarınızı kontrol edin veya daha sonra tekrar deneyin. Tarayıcı konsolunda (F12) daha fazla bilgi bulabilirsiniz.');
        }
        
        // Burç haritası oluştur
        await createZodiacChart(name, birthdate, birthtime, birthplace);
    } catch (error) {
        console.error('Form gönderimi sırasında hata:', error);
        loader.style.display = 'none';
        analysisContent.innerHTML = `
            <div class="analysis-section">
                <h3>İşlem Sırasında Hata</h3>
                <p>Üzgünüz, işlem sırasında bir hata oluştu: ${error.message}</p>
                <p>Lütfen daha sonra tekrar deneyin veya internet bağlantınızı kontrol edin.</p>
            </div>
        `;
        chartContainer.style.display = 'none';
        personalityAnalysis.style.display = 'block';
    }
});

// Burç haritası oluşturma fonksiyonu
async function createZodiacChart(name, birthdate, birthtime, birthplace) {
    try {
        // Doğum tarihinden burç hesapla
        const zodiacSign = calculateZodiacSign(birthdate);
        
        // Gezegenlerin ev konumlarını hesapla
        const planetaryHouses = calculatePlanetaryHouses(birthdate, birthtime);
        
        // Burç çemberini oluştur
        createZodiacWheel();
        
        // Burç çemberini canlandır
        setTimeout(() => {
            animateZodiacWheel();
        }, 500);
        
        // Burç bilgilerini göster
        displayChartInfo(name, birthdate, birthtime, birthplace, zodiacSign);
        
        // Ev analizini göster
        displayHouseAnalysis(planetaryHouses);
        
        // Gemini API ile kişilik analizi yap
        await generatePersonalityAnalysis(name, zodiacSign, planetaryHouses);
        
        // Global değişkende burç bilgisini sakla
        window.currentUserZodiac = zodiacSign;
        
        // Sonuçları göster
        loader.style.display = 'none';
        chartContainer.style.display = 'flex';
        houseAnalysis.style.display = 'block';
        personalityAnalysis.style.display = 'block';
        monthlyPredictions.style.display = 'block';
        
        // Aylık yorumları yükle (varsayılan olarak gelecek ay)
        setTimeout(() => {
            loadPredictionsForMonth(1);
            document.getElementById('nextMonth').classList.add('active');
            document.getElementById('currentMonth').classList.remove('active');
        }, 1000);
        
        // Sayfayı sonuçlara kaydır
         resultSection.scrollIntoView({ behavior: 'smooth' });
     } catch (error) {
        console.error('Hata:', error);
        loader.style.display = 'none';
        analysisContent.innerHTML = `<div class="error-message">Bir hata oluştu: ${error.message}</div>`;
        chartContainer.style.display = 'none';
        personalityAnalysis.style.display = 'block';
    }
}

// Doğum tarihinden burç hesaplama
function calculateZodiacSign(birthdate) {
    const date = new Date(birthdate);
    const day = date.getDate();
    const month = date.getMonth() + 1; // JavaScript'te aylar 0'dan başlar
    
    if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return zodiacSigns[0]; // Koç
    if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return zodiacSigns[1]; // Boğa
    if ((month === 5 && day >= 21) || (month === 6 && day <= 20)) return zodiacSigns[2]; // İkizler
    if ((month === 6 && day >= 21) || (month === 7 && day <= 22)) return zodiacSigns[3]; // Yengeç
    if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return zodiacSigns[4]; // Aslan
    if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return zodiacSigns[5]; // Başak
    if ((month === 9 && day >= 23) || (month === 10 && day <= 22)) return zodiacSigns[6]; // Terazi
    if ((month === 10 && day >= 23) || (month === 11 && day <= 21)) return zodiacSigns[7]; // Akrep
    if ((month === 11 && day >= 22) || (month === 12 && day <= 21)) return zodiacSigns[8]; // Yay
    if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return zodiacSigns[9]; // Oğlak
    if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return zodiacSigns[10]; // Kova
    if ((month === 2 && day >= 19) || (month === 3 && day <= 20)) return zodiacSigns[11]; // Balık
    
    return null; // Eğer bir eşleşme bulunamazsa
}

// Burç çemberini oluşturma
function createZodiacWheel() {
    zodiacWheel.innerHTML = '';
    
    // Önce çemberi oluştur
    const wheelBackground = document.createElement('div');
    wheelBackground.className = 'wheel-background';
    zodiacWheel.appendChild(wheelBackground);
    
    zodiacSigns.forEach((sign, index) => {
        const angle = (index * 30) * (Math.PI / 180); // Her burç 30 derece
        const radius = 120; // Çemberin yarıçapı
        
        // Burç pozisyonunu hesapla
        const x = radius * Math.cos(angle - Math.PI / 2); // -90 derece offset
        const y = radius * Math.sin(angle - Math.PI / 2);
        
        // Burç elementini oluştur
        const signElement = document.createElement('div');
        signElement.className = 'zodiac-sign';
        signElement.innerHTML = sign.symbol;
        signElement.style.left = `calc(50% + ${x}px - 20px)`; // 20px, elementin genişliğinin yarısı
        signElement.style.top = `calc(50% + ${y}px - 20px)`; // 20px, elementin yüksekliğinin yarısı
        signElement.style.backgroundColor = sign.color + 'CC'; // 80% opaklık ekle
        signElement.style.boxShadow = `0 0 15px ${sign.color}`;
        signElement.title = sign.name;
        signElement.setAttribute('data-sign', sign.name);
        
        // Burç elementini çembere ekle
        zodiacWheel.appendChild(signElement);
    });
    
    // Merkez noktası ekle
    const centerPoint = document.createElement('div');
    centerPoint.className = 'center-point';
    centerPoint.style.position = 'absolute';
    centerPoint.style.width = '20px';
    centerPoint.style.height = '20px';
    centerPoint.style.borderRadius = '50%';
    centerPoint.style.backgroundColor = 'white';
    centerPoint.style.left = 'calc(50% - 10px)';
    centerPoint.style.top = 'calc(50% - 10px)';
    centerPoint.style.boxShadow = '0 0 15px rgba(255, 255, 255, 0.8)';
    centerPoint.style.zIndex = '20';
    centerPoint.style.animation = 'pulse 2s infinite';
    
    zodiacWheel.appendChild(centerPoint);
}

// Burç haritası bilgilerini gösterme
function displayChartInfo(name, birthdate, birthtime, birthplace, zodiacSign) {
    if (!zodiacSign) {
        chartInfo.innerHTML = '<p>Burç bilgisi hesaplanamadı.</p>';
        return;
    }
    
    // Tarihi formatlama
    const formattedDate = new Date(birthdate).toLocaleDateString('tr-TR', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
    });
    
    chartInfo.innerHTML = `
        <div class="zodiac-card">
            <h3><i class="fas fa-user"></i> Kişisel Bilgiler</h3>
            <p><strong>Ad:</strong> ${name}</p>
            <p><strong>Doğum Tarihi:</strong> ${formattedDate}</p>
            <p><strong>Doğum Saati:</strong> ${birthtime}</p>
            <p><strong>Doğum Yeri:</strong> ${birthplace}</p>
        </div>
        
        <div class="zodiac-card">
            <h3><i class="fas fa-star"></i> Burç Bilgileri</h3>
            <p><strong>Burç:</strong> ${zodiacSign.name} ${zodiacSign.symbol}</p>
            <p><strong>Element:</strong> ${zodiacSign.element}</p>
            <p><strong>Yönetici Gezegen:</strong> ${zodiacSign.ruling}</p>
            <p><strong>Tarih Aralığı:</strong> ${zodiacSign.dates}</p>
        </div>
    `;
}

// Gemini API ile kişilik analizi yapma
async function generatePersonalityAnalysis(name, zodiacSign, planetaryHouses) {
    if (!zodiacSign) {
        analysisContent.innerHTML = '<p>Burç bilgisi olmadan kişilik analizi yapılamıyor.</p>';
        return;
    }
    
    try {
        // Ev analizini oluştur
        const houseAnalysis = generateHouseAnalysis(planetaryHouses, zodiacSign);
        
        // Kullanılabilecek Gemini modelleri - sırayla denenecek
        // Not: API'nin desteklediği modeller değişebilir, bu yüzden birkaç alternatif deniyoruz
        const models = [
            'gemini-1.5-flash',  // Yeni model
            'gemini-1.0-pro',    // Alternatif model
            'gemini-pro',        // Eski model
            'gemini-pro-vision'  // Başka bir alternatif
        ];
        
        console.log('Kişilik analizi için modeller deneniyor:', models);
        
        // Gezegen konumlarını string olarak hazırla
        let planetPositions = '';
        Object.entries(planetaryHouses).forEach(([planet, house]) => {
            planetPositions += `${planet}: ${house}. Ev, `;
        });
        
        // Detaylı gezegen-ev analizleri hazırla
        let detailedHouseAnalysis = '';
        Object.entries(planetaryHouses).forEach(([planet, houseNumber]) => {
            const house = astrologicalHouses.find(h => h.number === houseNumber);
            const planetInfo = planets.find(p => p.name === planet);
            if (house && planetInfo) {
                detailedHouseAnalysis += `\n${planet} ${houseNumber}. Evde (${house.name}): ${planetInfo.meaning} enerjisi ${house.area.toLowerCase()} alanında etkili. ${house.description} Bu kombinasyon kişinin bu alandaki yaklaşımını şekillendirir.\n`;
            }
        });
        
        // Prompt hazırlama
        const prompt = `
            Sen bir astroloji uzmanısın. ${name} adlı kişinin burcu ${zodiacSign.name}. 
            
            GEZEGEN KONUMLARI VE KİŞİYE ÖZEL YORUMLARI:
            ${detailedHouseAnalysis}
            
            Bu kişinin burç özelliklerine ve yukarıdaki gezegen-ev konumlarına göre çok detaylı ve kişiselleştirilmiş bir analiz yap. 
            
            Analiz şu bölümleri içermeli:
            1. Genel Kişilik Özellikleri (burç + gezegen konumları)
            2. Güçlü ve Zayıf Yönleri (hangi evlerdeki gezegenler hangi güçleri/zayıflıkları getiriyor)
            3. İlişkilerdeki Davranışları (7. ev, 5. ev, Venüs konumu etkisi)
            4. Kariyer Eğilimleri (10. ev, 6. ev, Mars ve Satürn konumu etkisi)
            5. Yaşam Felsefesi (9. ev, 12. ev, Jüpiter konumu etkisi)
            6. Aile ve İç Dünya (4. ev, Ay konumu etkisi)
            7. İletişim ve Sosyal Hayat (3. ev, 11. ev, Merkür konumu etkisi)
            
            Her bölümde mutlaka ilgili gezegen-ev kombinasyonlarından örnekler ver ve bunların kişinin hayatında nasıl yansıdığını açıkla.
            Sadece genel burç özelliklerini değil, özellikle gezegen konumlarının getirdiği kişiye özel durumları vurgula.
            Bilimsel olmayan abartılı ifadelerden kaçın, gerçekçi ve dengeli bir analiz sun.
            Yanıtını düz metin olarak ver, HTML etiketleri kullanma. Her bölümü başlık ve içerik olarak ayır.
        `;
        
        let lastError = null;
        
        // Her model için deneme yap
        for (const model of models) {
            try {
                console.log(`${model} modeli ile analiz deneniyor...`);
                
                // API isteği gönderme
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${API_KEY}`;
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }]
                    })
                });
                
                if (!response.ok) {
                    throw new Error(`API hatası: ${response.status} - ${response.statusText}`);
                }
                
                // API yanıtını işle
                const responseText = await response.text();
                console.log('API yanıtı (ham):', responseText);
                
                try {
                    const data = JSON.parse(responseText);
                    
                    // Farklı yanıt formatlarını kontrol et
                    if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                        const analysisText = data.candidates[0].content.parts[0].text;
                        formatAndDisplayAnalysis(analysisText);
                        console.log(`${model} modeli başarıyla kullanıldı.`);
                        return; // Başarılı olduğunda fonksiyondan çık
                    } else if (data.content && data.content.parts) {
                        const analysisText = data.content.parts[0].text;
                        formatAndDisplayAnalysis(analysisText);
                        console.log(`${model} modeli başarıyla kullanıldı.`);
                        return; // Başarılı olduğunda fonksiyondan çık
                    } else {
                        console.warn(`${model} modeli için API yanıtı beklenen formatta değil:`, data);
                        throw new Error('API yanıtı beklenen formatta değil');
                    }
                    
                    // Metni formatlayıp görüntüleme fonksiyonu
                    function formatAndDisplayAnalysis(text) {
                        // HTML etiketlerini temizle
                        text = text.replace(/<[^>]*>/g, '');
                        
                        // Üç nokta (...) karakterlerini temizle
                        text = text.replace(/\.{3,}/g, '.');
                        
                        // Metni satırlara böl
                        const lines = text.split('\n').filter(line => line.trim() !== '');
                        let formattedHTML = '';
                        let currentSection = null;
                        let sectionContent = [];
                        
                        // Her satırı işle
                        for (let i = 0; i < lines.length; i++) {
                            const line = lines[i].trim();
                            
                            // HTML etiketlerini ve üç noktaları temizle
                            const cleanLine = line.replace(/<[^>]*>/g, '').replace(/\.{3,}/g, '.');
                            
                            // Başlık satırı mı kontrol et (sayı ile başlıyorsa veya başlık formatındaysa)
                            if (cleanLine.match(/^\d+\.\s/) || cleanLine.match(/^[A-Za-zÇçĞğİıÖöŞşÜü\s]+:/) || 
                                cleanLine.includes('Kişilik Özellikleri') || cleanLine.includes('Güçlü ve Zayıf') || 
                                cleanLine.includes('İlişkilerdeki') || cleanLine.includes('Kariyer') || 
                                cleanLine.includes('Yaşam Felsefesi')) {
                                
                                // Önceki bölümü ekle
                                if (currentSection && sectionContent.length > 0) {
                                    formattedHTML += `
                                    <div class="analysis-section">
                                        <h3>${currentSection}</h3>
                                        <p>${sectionContent.join(' ')}</p>
                                    </div>`;
                                }
                                
                                // Yeni bölüm başlat
                                currentSection = cleanLine;
                                sectionContent = [];
                            } else if (currentSection) {
                                // İçerik satırı, mevcut bölüme ekle
                                sectionContent.push(cleanLine);
                            }
                        }
                        
                        // Son bölümü ekle
                        if (currentSection && sectionContent.length > 0) {
                            formattedHTML += `
                            <div class="analysis-section">
                                <h3>${currentSection}</h3>
                                <p>${sectionContent.join(' ')}</p>
                            </div>`;
                        }
                        
                        // Eğer hiç bölüm oluşturulmadıysa, tüm metni tek bölüm olarak göster
                        if (formattedHTML === '') {
                            // Metni temizle
                            const cleanText = text.replace(/<[^>]*>/g, '').replace(/\.{3,}/g, '.');
                            
                            formattedHTML = `
                            <div class="analysis-section">
                                <h3>Kişilik Analizi</h3>
                                <p>${cleanText}</p>
                            </div>`;
                        }
                        
                        // HTML'i sayfaya ekle
                        analysisContent.innerHTML = formattedHTML;
                        
                        // Animasyonları başlat
                        startAnalysisAnimations();
                    }
                } catch (parseError) {
                    console.error('JSON ayrıştırma hatası:', parseError);
                    throw new Error(`API yanıtı geçerli JSON değil: ${parseError.message}`);
                }
            } catch (error) {
                console.error(`${model} modeli ile analiz başarısız:`, error);
                lastError = error;
                // Bu model başarısız oldu, bir sonraki modeli dene
                continue;
            }
        }
        
        // Tüm modeller başarısız olduysa son hatayı fırlat
        const errorMessage = lastError?.message || 'Bilinmeyen hata';
        console.error('Tüm API modelleri başarısız oldu. Son hata:', errorMessage);
        
        // Hata mesajını analiz et ve daha açıklayıcı bir mesaj oluştur
        let userFriendlyMessage = '';
        
        if (errorMessage.includes('404')) {
            userFriendlyMessage = 'API endpoint bulunamadı. Gemini API\'nin kullandığınız model adlarını desteklemediği anlamına gelebilir.';
        } else if (errorMessage.includes('403')) {
            userFriendlyMessage = 'API erişim izni reddedildi. API anahtarınız geçersiz veya kısıtlanmış olabilir.';
        } else if (errorMessage.includes('429')) {
            userFriendlyMessage = 'API istek limiti aşıldı. Lütfen daha sonra tekrar deneyin.';
        } else if (errorMessage.includes('500')) {
            userFriendlyMessage = 'Gemini API sunucusunda bir hata oluştu. Lütfen daha sonra tekrar deneyin.';
        } else {
            userFriendlyMessage = 'API ile iletişim kurulurken bir hata oluştu. Lütfen internet bağlantınızı kontrol edin ve daha sonra tekrar deneyin.';
        }
        
        throw new Error(`Kişilik analizi oluşturulamadı: ${userFriendlyMessage} (Hata kodu: ${errorMessage})`);
    } catch (error) {
        console.error('Kişilik analizi hatası:', error);
        analysisContent.innerHTML = `
            <div class="analysis-section">
                <h3>Kişilik Analizi Yapılamadı</h3>
                <p>Üzgünüz, kişilik analizi oluşturulurken bir hata oluştu: ${error.message}</p>
                <p>Lütfen daha sonra tekrar deneyin veya internet bağlantınızı kontrol edin.</p>
            </div>
        `;
    }
}

// Animasyonları başlatma fonksiyonu
function startAnalysisAnimations() {
    // Tüm analiz bölümlerini seç
    const sections = document.querySelectorAll('.analysis-section');
    const heading = document.querySelector('.personality-analysis h2');
    
    // Başlığa animasyon ekle
    if (heading) {
        heading.classList.add('animate__animated', 'animate__fadeIn');
        heading.style.opacity = '1';
    }
    
    // Her bölüme animasyon ekle
    sections.forEach((section, index) => {
        // Gecikme süresi hesapla (her bölüm için artan gecikme)
        const delay = 300 + (index * 200);
        
        // Animasyon sınıflarını ekle
        setTimeout(() => {
            section.classList.add('animate__animated', 'animate__fadeInUp');
            section.style.opacity = '1';
            section.style.transform = 'translateY(0)';
            
            // Başlık ve paragraf için ayrı animasyonlar
            const heading = section.querySelector('h3');
            const paragraph = section.querySelector('p');
            
            if (heading) {
                heading.style.opacity = '0';
                setTimeout(() => {
                    heading.classList.add('animate__animated', 'animate__fadeInLeft');
                    heading.style.opacity = '1';
                }, 100);
            }
            
            if (paragraph) {
                paragraph.style.opacity = '0';
                setTimeout(() => {
                    paragraph.classList.add('animate__animated', 'animate__fadeIn');
                    paragraph.style.opacity = '1';
                }, 300);
            }
        }, delay);
    });
}

// Burç çemberini canlandırma fonksiyonu
function animateZodiacWheel() {
    const wheel = document.getElementById('zodiacWheel');
    const wheelBg = document.querySelector('.wheel-background');
    const signs = document.querySelectorAll('.zodiac-sign');
    
    // Çemberi döndür
    wheel.classList.add('rotate-animation');
    
    // Arka plan için ters yönde dönme animasyonu ekle
    if (wheelBg) {
        wheelBg.style.animation = 'rotateWheel 40s linear infinite reverse';
    }
    
    // Her burç işaretini canlandır
    signs.forEach((sign, index) => {
        // Önce görünür yap
        sign.style.opacity = '0';
        sign.style.transform = 'scale(0.5)';
        
        setTimeout(() => {
            sign.style.opacity = '1';
            sign.style.transform = 'scale(1)';
            sign.classList.add('pulse-animation');
            
            // Burç adını göster
            const signName = sign.getAttribute('data-sign');
            if (signName) {
                const tooltip = document.createElement('div');
                tooltip.className = 'sign-tooltip';
                tooltip.textContent = signName;
                tooltip.style.position = 'absolute';
                tooltip.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
                tooltip.style.color = 'white';
                tooltip.style.padding = '5px 10px';
                tooltip.style.borderRadius = '5px';
                tooltip.style.fontSize = '12px';
                tooltip.style.opacity = '0';
                tooltip.style.transition = 'opacity 0.3s ease';
                tooltip.style.zIndex = '30';
                
                sign.appendChild(tooltip);
                
                sign.addEventListener('mouseenter', () => {
                    tooltip.style.opacity = '1';
                });
                
                sign.addEventListener('mouseleave', () => {
                    tooltip.style.opacity = '0';
                });
            }
        }, index * 150);
    });
}

// Gezegen galerisi interaktivitesi
function initializePlanetGallery() {
    const planetItems = document.querySelectorAll('.planet-item');
    const planetGalleryInner = document.querySelector('.planet-gallery-inner');
    
    // Hover efektleri
    planetItems.forEach((item) => {
        item.addEventListener('mouseenter', () => {
            const planet = item.querySelector('.planet');
            planet.style.transform = 'scale(1.2) rotate(15deg)';
            planet.style.filter = 'drop-shadow(0 0 30px currentColor) brightness(1.5)';
            
            // Animasyonu geçici olarak durdur
            planetGalleryInner.style.animationPlayState = 'paused';
        });
        
        item.addEventListener('mouseleave', () => {
            const planet = item.querySelector('.planet');
            planet.style.transform = 'scale(1) rotate(0deg)';
            planet.style.filter = 'drop-shadow(0 0 20px currentColor)';
            
            // Animasyonu devam ettir
            planetGalleryInner.style.animationPlayState = 'running';
        });
    });
}

// Aylık burç yorumları fonksiyonları
function generateMonthlyPredictions(zodiacSign, monthOffset = 0) {
    const predictions = [];
    const currentDate = new Date();
    const targetDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + monthOffset, 1);
    
    predictionCategories.forEach(category => {
        const templates = monthlyPredictionTemplates[category.key];
        const randomTemplate = templates[Math.floor(Math.random() * templates.length)];
        
        // Rastgele tarih ve hafta oluştur
        const randomDay = Math.floor(Math.random() * 28) + 1;
        const randomWeek = ['birinci', 'ikinci', 'üçüncü', 'dördüncü'][Math.floor(Math.random() * 4)];
        const futureDate = new Date(targetDate.getFullYear(), targetDate.getMonth(), randomDay);
        const formattedDate = futureDate.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' });
        
        // Template'i doldur
        let predictionText = randomTemplate
            .replace('{date}', formattedDate)
            .replace('{week}', randomWeek);
        
        // Burç özelliklerine göre kişiselleştir
        if (zodiacSign) {
            predictionText = personalizeForZodiac(predictionText, zodiacSign, category.key);
        }
        
        predictions.push({
            category: category.name,
            icon: category.icon,
            text: predictionText,
            date: formattedDate
        });
    });
    
    return predictions;
}

function personalizeForZodiac(text, zodiacSign, category) {
    // Burç özelliklerine göre metni kişiselleştir
    const zodiacTraits = {
        'Koç': { energy: 'yüksek', approach: 'cesur', element: 'ateş' },
        'Boğa': { energy: 'sabit', approach: 'sabırlı', element: 'toprak' },
        'İkizler': { energy: 'değişken', approach: 'meraklı', element: 'hava' },
        'Yengeç': { energy: 'duygusal', approach: 'koruyucu', element: 'su' },
        'Aslan': { energy: 'yaratıcı', approach: 'lider', element: 'ateş' },
        'Başak': { energy: 'analitik', approach: 'mükemmeliyetçi', element: 'toprak' },
        'Terazi': { energy: 'dengeli', approach: 'diplomatik', element: 'hava' },
        'Akrep': { energy: 'yoğun', approach: 'derin', element: 'su' },
        'Yay': { energy: 'özgür', approach: 'maceraperest', element: 'ateş' },
        'Oğlak': { energy: 'disiplinli', approach: 'hedef odaklı', element: 'toprak' },
        'Kova': { energy: 'yenilikçi', approach: 'bağımsız', element: 'hava' },
        'Balık': { energy: 'sezgisel', approach: 'empatik', element: 'su' }
    };
    
    const trait = zodiacTraits[zodiacSign.name];
    if (trait) {
        // Burç özelliklerine göre ek cümleler ekle
        if (category === 'career' && trait.approach === 'lider') {
            text += " Doğal liderlik özelliklerinin ön plana çıkacağı bir dönem!";
        } else if (category === 'love' && trait.energy === 'duygusal') {
            text += " Duygusal derinliğin ilişkilerinde büyük bir avantaj olacak.";
        } else if (category === 'personal' && trait.approach === 'mükemmeliyetçi') {
            text += " Detaylara olan dikkatinle harika sonuçlar elde edeceksin.";
        }
    }
    
    return text;
}

function displayMonthlyPredictions(predictions, monthName) {
    if (!predictions || predictions.length === 0) {
        predictionContent.innerHTML = '<div class="loading-predictions">Yorumlar yükleniyor...</div>';
        return;
    }
    
    let html = '';
    predictions.forEach(prediction => {
        html += `
            <div class="prediction-card">
                <div class="prediction-category">
                    <div class="category-icon">${prediction.icon}</div>
                    <div class="category-title">${prediction.category}</div>
                </div>
                <div class="prediction-text">${prediction.text}</div>
                <div class="prediction-date">Önemli tarih: ${prediction.date}</div>
            </div>
        `;
    });
    
    predictionContent.innerHTML = html;
}

function initializeMonthlyPredictions() {
    const currentMonthBtn = document.getElementById('currentMonth');
    const nextMonthBtn = document.getElementById('nextMonth');
    const futureMonthBtn = document.getElementById('futureMonth');
    
    if (!currentMonthBtn || !nextMonthBtn || !futureMonthBtn) return;
    
    // Ay isimlerini güncelle
    const currentDate = new Date();
    const monthNames = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
                       'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
    
    currentMonthBtn.textContent = monthNames[currentDate.getMonth()];
    nextMonthBtn.textContent = monthNames[(currentDate.getMonth() + 1) % 12];
    futureMonthBtn.textContent = monthNames[(currentDate.getMonth() + 2) % 12];
    
    // Buton olaylarını ekle
    currentMonthBtn.addEventListener('click', () => {
        setActiveMonth(currentMonthBtn);
        loadPredictionsForMonth(0);
    });
    
    nextMonthBtn.addEventListener('click', () => {
        setActiveMonth(nextMonthBtn);
        loadPredictionsForMonth(1);
    });
    
    futureMonthBtn.addEventListener('click', () => {
        setActiveMonth(futureMonthBtn);
        loadPredictionsForMonth(2);
    });
}

function setActiveMonth(activeBtn) {
    document.querySelectorAll('.month-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    activeBtn.classList.add('active');
}

function loadPredictionsForMonth(monthOffset) {
    // Mevcut burç bilgisini al
    const currentZodiac = window.currentUserZodiac || null;
    
    if (currentZodiac) {
        const predictions = generateMonthlyPredictions(currentZodiac, monthOffset);
        const monthNames = ['Bu Ay', 'Gelecek Ay', '2 Ay Sonra'];
        displayMonthlyPredictions(predictions, monthNames[monthOffset]);
    } else {
        predictionContent.innerHTML = '<div class="loading-predictions">Önce burç analizi yapın!</div>';
    }
}

// Sayfa yüklendiğinde
document.addEventListener('DOMContentLoaded', () => {
    // Sonuç bölümünü gizle
    resultSection.style.display = 'none';
    
    // Gezegen galerisini başlat
    initializePlanetGallery();
    
    // Aylık yorumlar butonlarını başlat
    initializeMonthlyPredictions();
    
    // Animasyon CSS'ini ekle
    const animationCSS = document.createElement('link');
    animationCSS.rel = 'stylesheet';
    animationCSS.href = 'https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css';
    document.head.appendChild(animationCSS);
});