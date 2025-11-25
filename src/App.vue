<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import { 
  MapPin, 
  Navigation, 
  Sun, 
  CloudRain, 
  CloudSun, 
  Utensils, 
  Camera, 
  ShoppingBag, 
  Coffee, 
  Info, 
  Plane, 
  Hotel, 
  Phone, 
  Wallet, 
  Plus, 
  Trash2, 
  Star, 
  AlertCircle, 
  CheckCircle2, 
  Users, 
  ArrowRightLeft, 
  Banknote, 
  RefreshCcw, 
  Calculator,
  Loader2
} from 'lucide-vue-next';

// --- Firebase Imports ---
import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInAnonymously, 
  onAuthStateChanged,
  signInWithCustomToken
} from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  deleteDoc, 
  doc, 
  onSnapshot, 
  query, 
  orderBy, 
  setDoc,
  getDoc,
  serverTimestamp 
} from 'firebase/firestore';

// --- Firebase Initialization (本地開發設定) ---

let firebaseConfig;
let appId = 'default-app-id';

// 1. 嘗試讀取環境變數 (適用於 Vibe Coding 線上環境)
try {
  if (typeof __firebase_config !== 'undefined') {
    firebaseConfig = JSON.parse(__firebase_config);
    appId = typeof __app_id !== 'undefined' ? __app_id : appId;
  }
} catch (e) {
  // 忽略錯誤，繼續執行本地設定
}

// 2. 如果沒有環境變數 (本地開發)，請在此處填入您的 Firebase Config
// 您可以從 Firebase Console -> Project Settings -> General -> Your apps 取得
if (!firebaseConfig) {
  firebaseConfig = {
    apiKey: "AIzaSyCkJmn91nOgJ-DQzG0FaSBhrshzPScnYpE",
    authDomain: "bangkok1127-fe8e2.firebaseapp.com",
    projectId: "bangkok1127-fe8e2",
    storageBucket: "bangkok1127-fe8e2.firebasestorage.app",
    messagingSenderId: "739765521984",
    appId: "1:739765521984:web:a8afd293c030f8bb6299a5",
    measurementId: "G-BF3KE1EYVY"
  };
  appId = 'my-local-dev-app'; // 本地開發用的專案 ID
}

// 初始化 Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// 使用者狀態與載入狀態
const user = ref(null);
const isFirebaseReady = ref(false);

// --- 資料設定 (Data) ---

const tripInfo = {
  title: "曼谷 5 天 4 夜之旅",
  date: "2025/11/27 - 12/01",
  flight: {
    arrival: "抵達 BKK 12:35",
    departure: "離開 BKK 11:20"
  },
  hotel: {
    name: "Ramada By Wyndham Bangkok Sukhumvit 87",
    note: "近 BTS Bang Chak 站",
    address: "Ramada By Wyndham Bangkok Sukhumvit 87"
  },
  emergency: [
    { label: "觀光警察", number: "1155" },
    { label: "急救中心", number: "1669" },
    { label: "駐泰辦事處", number: "(66) 81-666-4006" }
  ]
};

const itineraryData = [
  {
    day: 1,
    date: "11/27 (四)",
    title: "抵達與市區精華",
    weather: "晴時多雲 32°C",
    events: [
      {
        time: "09:40 - 15:30",
        title: "抵達 BKK & 飯店 Check-in",
        category: "transport",
        location: "Ramada By Wyndham Bangkok Sukhumvit 87",
        desc: "台灣出發抵達曼谷，建議預訂機場接送直達飯店。",
        tags: ["重要", "接送"],
        tips: "機場接送通常在 3 號門或 4 號門舉牌，記得確認預約單。"
      },
      {
        time: "16:00 - 17:30",
        title: "四面佛參拜 & Central World",
        category: "attraction",
        location: "Erawan Shrine",
        desc: "參拜著名的四面佛，並在周邊商圈拍照。",
        tags: ["必訪", "文化"],
        tips: "參拜順序：順時針方向。願望實現後記得回來還願。Central World 前廣場常有市集。"
      },
      {
        time: "18:00 - 19:30",
        title: "Krua Apsorn (One Bangkok)",
        category: "food",
        location: "One Bangkok",
        desc: "米其林推薦餐廳，位於市中心精華區。",
        tags: ["必吃美食", "米其林"],
        tips: "推薦必點：蟹肉烘蛋 (Kai Foo Poo)、黃咖哩炒蟹。不辣但香氣十足。"
      },
      {
        time: "20:00 - 22:00",
        title: "One Bangkok 深度體驗",
        category: "shopping",
        location: "One Bangkok",
        desc: "探索曼谷最新地標商場，體驗奢華與設計。",
        tags: ["新地標", "逛街"],
        tips: "MRT Lumphini 站旁。逛完可直接搭捷運回飯店。"
      },
      {
        time: "22:30",
        title: "泰式按摩 / 休息",
        category: "relax",
        location: "Sukhumvit 87",
        desc: "找一家飯店附近的按摩店放鬆身心。",
        tags: ["放鬆"],
        tips: "通常 1 小時足底按摩約 300-500 泰銖，記得給師傅 50-100 銖小費。"
      }
    ]
  },
  {
    day: 2,
    date: "11/28 (五)",
    title: "河畔經典與遊船",
    weather: "晴朗炎熱 34°C",
    events: [
      {
        time: "08:30 - 12:30",
        title: "舊城區巡禮 (大皇宮/臥佛寺/鄭王廟)",
        category: "attraction",
        location: "The Grand Palace",
        desc: "曼谷最經典的寺廟與皇宮群。",
        tags: ["文化遺產", "服裝注意"],
        tips: "嚴格服裝規定：不可穿無袖、短褲、拖鞋。建議穿著輕薄長褲。鄭王廟適合拍網美照。"
      },
      {
        time: "12:30 - 14:30",
        title: "舊城區午餐",
        category: "food",
        location: "Old Town Bangkok",
        desc: "在充滿歷史氛圍的舊城區享用午餐。",
        tags: ["悠閒"],
        tips: "推薦嘗試：泰式炒河粉 (Pad Thai) 或船麵。"
      },
      {
        time: "14:30 - 17:30",
        title: "ICONSIAM & SookSiam",
        category: "shopping",
        location: "ICONSIAM",
        desc: "前往湄南河畔地標百貨，探索室內水上市場。",
        tags: ["必逛", "室內水上市場"],
        tips: "G 樓的 SookSiam 匯集全泰國小吃，冷氣開放超舒服。必買：泰奶、椰子煎餅。"
      },
      {
        time: "17:30 - 19:00",
        title: "ICONSIAM 晚餐 & 水舞秀",
        category: "show",
        location: "ICONSIAM River Park",
        desc: "欣賞河畔水舞秀 (18:30 場次)。",
        tags: ["免費表演"],
        tips: "建議提前 10 分鐘到河畔廣場卡位，視野較佳。"
      },
      {
        time: "19:00 - 21:30",
        title: "昭披耶公主號遊船晚餐",
        category: "food",
        location: "ICONSIAM Pier",
        desc: "在遊船上享用自助餐並欣賞夜景。",
        tags: ["浪漫", "自助餐"],
        tips: "ICONSIAM 碼頭報到。船上冷氣較強，建議帶件薄外套。"
      }
    ]
  },
  {
    day: 3,
    date: "11/29 (六)",
    title: "近郊一日遊 & 夜市",
    weather: "午後雷陣雨 31°C",
    events: [
      {
        time: "07:30 - 17:00",
        title: "丹嫩莎朵 & 美功鐵道市場",
        category: "attraction",
        location: "Maeklong Railway Market",
        desc: "體驗傳統水上市場與火車穿過市場的奇景。",
        tags: ["必訪", "特色體驗"],
        tips: "美功火車經過時非常靠近，請注意安全。水上市場搭手搖船記得殺價，或直接購買含船票的一日遊。"
      },
      {
        time: "18:00 - 21:00",
        title: "喬德夜市 (Jodd Fairs)",
        category: "food",
        location: "Jodd Fairs Rama 9",
        desc: "曼谷最紅的文青夜市。",
        tags: ["必吃", "網美打卡"],
        tips: "必吃：火山排骨 (Leng Saap)、水果西瓜冰沙。人潮眾多，小心隨身財物。"
      },
      {
        time: "21:30",
        title: "高空酒吧 / 按摩",
        category: "relax",
        location: "Tichuca Rooftop Bar",
        desc: "自由選擇：去 Tichuca 看水母燈或回飯店按摩。",
        tags: ["夜生活"],
        tips: "高空酒吧通常有服裝規定 (Smart Casual)，不可穿拖鞋運動褲。"
      }
    ]
  },
  {
    day: 4,
    date: "11/30 (日)",
    title: "週末市集與海鮮",
    weather: "晴朗 33°C",
    events: [
      {
        time: "10:00 - 13:30",
        title: "洽圖洽週末市集",
        category: "shopping",
        location: "Chatuchak Weekend Market",
        desc: "世界最大週末市集，尋寶好去處。",
        tags: ["購物天堂", "週末限定"],
        tips: "必吃：椰子冰淇淋。天氣極熱，請多補充水分。看到喜歡的直接買，很難走回頭路找到同一家店。"
      },
      {
        time: "14:30 - 17:30",
        title: "吞武里海鮮市場",
        category: "food",
        location: "Thonburi Market Place",
        desc: "現撈海鮮，代客料理，價格實惠。",
        tags: ["海鮮控必去", "高CP值"],
        tips: "建議點：烤大頭蝦、生蠔、咖哩蟹。當作今日主餐大吃一頓！"
      },
      {
        time: "18:30 - 21:00",
        title: "Terminal 21 Asok",
        category: "shopping",
        location: "Terminal 21 Asok",
        desc: "以機場航站為主題的百貨公司。",
        tags: ["特色廁所", "美食街"],
        tips: "每一層廁所都有不同國家主題，非常有趣。頂樓美食街 PIER 21 超級便宜又好吃。"
      },
      {
        time: "21:30",
        title: "SPA / 按摩",
        category: "relax",
        location: "Sukhumvit",
        desc: "最後一晚，好好消除幾天來的疲勞。",
        tags: ["放鬆"],
        tips: "推薦 Health Land 或 Let's Relax 等連鎖品牌，品質穩定。"
      }
    ]
  },
  {
    day: 5,
    date: "12/01 (一)",
    title: "返程",
    weather: "多雲 32°C",
    events: [
      {
        time: "08:00 - 09:00",
        title: "早餐 & Check-out",
        category: "hotel",
        location: "Ramada By Wyndham Bangkok Sukhumvit 87",
        desc: "整理行李，辦理退房。",
        tags: ["退房"],
        tips: "檢查隨身物品，護照確認在身上。"
      },
      {
        time: "09:00 - 09:30",
        title: "前往 BKK 機場",
        category: "transport",
        location: "Suvarnabhumi Airport",
        desc: "前往蘇凡納布機場，準備搭機。",
        tags: ["提早出發"],
        tips: "曼谷交通易塞車，務必預留充足時間。建議起飛前 3 小時抵達機場。"
      }
    ]
  }
];

// --- 狀態管理 (State) ---

const activeTab = ref('itinerary');

// 1. 導航功能
const handleNav = (location) => {
  const query = encodeURIComponent(location);
  window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
};

// 2. 匯率換算邏輯
const thb = ref('100');
const twd = ref('');
const rate = ref(0.94); // 1 THB = 0.94 TWD
const commonAmounts = [20, 50, 100, 200, 300, 500, 1000, 2000];
const isSwapped = ref(false); // 新增：交換狀態

// 初始化與監聽
watch(rate, () => {
    // 當匯率改變時，重新計算 TWD
    if (!isNaN(parseFloat(thb.value))) {
        twd.value = (parseFloat(thb.value) * rate.value).toFixed(0);
    }
}, { immediate: true });

const handleThbChange = (e) => {
  const val = e.target.value;
  thb.value = val;
  const thbVal = parseFloat(val);
  if (!isNaN(thbVal)) {
    twd.value = (thbVal * rate.value).toFixed(0);
  } else {
    twd.value = '';
  }
};

const handleTwdChange = (e) => {
  const val = e.target.value;
  twd.value = val;
  const twdVal = parseFloat(val);
  if (!isNaN(twdVal) && rate.value !== 0) {
    thb.value = (twdVal / rate.value).toFixed(0);
  } else {
    thb.value = '';
  }
};

const setCommonAmount = (amount) => {
    thb.value = amount.toString();
    twd.value = (amount * rate.value).toFixed(0);
};

// --- Firebase 整合 (3. 預算與分帳邏輯) ---
const members = ref([]);
const newMemberName = ref('');
const isAddingMember = ref(false);
const items = ref([]); // 現在從 Firebase 載入
const newItem = ref({ title: "", amount: "", payer: "我" });

// Firebase Refs
const expensesCollection = computed(() => 
  collection(db, 'artifacts', appId, 'public', 'data', 'expenses')
);
const membersDocRef = computed(() => 
  doc(db, 'artifacts', appId, 'public', 'data', 'config', 'members')
);

// Auth & Listener Setup
onMounted(async () => {
  // 1. Auth Logic - Handle both environments
  try {
    if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
      // 平台環境：使用 Custom Token
      await signInWithCustomToken(auth, __initial_auth_token);
    } else {
      // 本地環境：使用匿名登入
      await signInAnonymously(auth);
    }
  } catch (error) {
    console.error("Auth Error:", error);
    // 如果 Custom Token 失敗，嘗試匿名登入作為後備
    try { await signInAnonymously(auth); } catch (e) { console.error("Anonymous Auth Failed:", e); }
  }

  // 2. Listeners
  onAuthStateChanged(auth, async (u) => {
    user.value = u;
    if (u) {
      // 監聽支出項目 (Public Data)
      const q = query(expensesCollection.value, orderBy('createdAt', 'desc'));
      onSnapshot(q, (snapshot) => {
        items.value = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        isFirebaseReady.value = true;
      }, (err) => {
         console.error("Error fetching items:", err);
         // 本地開發常見錯誤提示
         if (err.code === 'permission-denied') {
           alert("Firebase 權限不足。請檢查 Firestore Rules 是否允許寫入。\n(請參考 Setup Guide)");
         }
      });

      // 監聽成員列表 (Single Config Doc for Simplicity)
      onSnapshot(membersDocRef.value, (docSnap) => {
        if (docSnap.exists()) {
          members.value = docSnap.data().list || [];
        } else {
          // 初始化預設成員
          const defaultMembers = ['我', '旅伴'];
          setDoc(membersDocRef.value, { list: defaultMembers });
          members.value = defaultMembers;
        }
      }, (err) => {
         console.error("Error fetching members:", err);
      });
    }
  });
});

// Actions (Mutations)
const addMember = async () => {
  if (!user.value) return;
  if (newMemberName.value.trim() && !members.value.includes(newMemberName.value)) {
    const updatedList = [...members.value, newMemberName.value];
    // 更新 Firestore (Single Doc)
    await setDoc(membersDocRef.value, { list: updatedList }, { merge: true });
    newMemberName.value = '';
    isAddingMember.value = false;
  }
};

const addBudgetItem = async () => {
  if (!user.value) return;
  if (!newItem.value.title || !newItem.value.amount) return;
  
  await addDoc(expensesCollection.value, {
    title: newItem.value.title,
    amount: Number(newItem.value.amount),
    type: "other",
    payer: newItem.value.payer,
    createdAt: serverTimestamp()
  });

  newItem.value.title = "";
  newItem.value.amount = "";
};

const removeBudgetItem = async (id) => {
  if (!user.value) return;
  const docRef = doc(expensesCollection.value, id);
  await deleteDoc(docRef);
};

const removeMember = async (member) => {
  if (!user.value) return;
  const updatedList = members.value.filter((m) => m !== member);
  await setDoc(membersDocRef.value, { list: updatedList }, { merge: true });
};

const settlement = computed(() => {
  const total = items.value.reduce((sum, item) => sum + item.amount, 0);
  const perPerson = total / (members.value.length || 1);
  
  const balances = members.value.map(member => {
    const paid = items.value.filter(i => i.payer === member).reduce((sum, i) => sum + i.amount, 0);
    const balance = paid - perPerson;
    return { name: member, paid, balance };
  });

  return { total, perPerson, balances };
});

// --- 輔助函式 (Helpers) ---

const getCategoryIcon = (category) => {
    const icons = {
        food: Utensils,
        shopping: ShoppingBag,
        attraction: Camera,
        transport: Plane,
        relax: Coffee,
        hotel: Hotel,
        show: Star
    };
    return icons[category] || MapPin;
};

const getCategoryColor = (category) => {
    const colors = {
        food: 'text-orange-500',
        shopping: 'text-pink-500',
        attraction: 'text-emerald-500',
        transport: 'text-sky-500',
        relax: 'text-purple-500',
        hotel: 'text-indigo-500',
        show: 'text-yellow-500'
    };
    return colors[category] || 'text-gray-500';
};

const getWeatherIcon = (weather) => {
    if (weather.includes("雨")) return CloudRain;
    if (weather.includes("多雲")) return CloudSun;
    return Sun;
};

const getWeatherColor = (weather) => {
    if (weather.includes("雨")) return 'text-blue-400';
    if (weather.includes("多雲")) return 'text-gray-400';
    return 'text-amber-400';
};
</script>

<template>
  <div class="min-h-screen bg-stone-50 font-sans text-stone-800 pb-[calc(env(safe-area-inset-bottom)+5rem)]">
    
    <!-- Header -->
    <header class="bg-white sticky top-0 z-20 shadow-sm border-b border-stone-100 pt-[env(safe-area-inset-top)]">
      <div class="px-4 py-3 flex justify-between items-center">
        <div>
          <h1 class="text-xl font-black text-stone-800 tracking-tight">{{ tripInfo.title }}</h1>
          <p class="text-xs text-stone-500 font-medium mt-0.5">{{ tripInfo.date }}</p>
        </div>
        <div class="w-8 h-8 rounded-full bg-stone-100 flex items-center justify-center border border-stone-200">
          <span class="text-xs font-bold text-stone-600">TPE</span>
        </div>
      </div>
    </header>

    <!-- Main Content -->
    <main class="max-w-md mx-auto min-h-[calc(100vh-140px)]">
      
      <!-- 1. Itinerary Tab -->
      <div v-if="activeTab === 'itinerary'" class="px-4 py-6">
        <div v-for="dayData in itineraryData" :key="dayData.day" class="mb-8 last:mb-24">
          <!-- Date Header -->
          <div class="sticky top-[60px] z-10 bg-stone-50/95 backdrop-blur-md py-4 px-1 border-b border-stone-200 mb-4 flex justify-between items-center">
            <div>
              <h3 class="text-xl font-bold text-stone-800">Day {{ dayData.day }}</h3>
              <div class="flex items-center gap-2 text-sm text-stone-500">
                <span>{{ dayData.date }}</span>
                <span class="w-1 h-1 rounded-full bg-stone-300"></span>
                <span>{{ dayData.title }}</span>
              </div>
            </div>
            <!-- Weather Badge -->
            <div class="flex items-center gap-1.5 bg-white/80 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm text-xs font-medium text-slate-600 border border-slate-100">
              <component :is="getWeatherIcon(dayData.weather)" :size="14" :class="getWeatherColor(dayData.weather)" />
              {{ dayData.weather }}
            </div>
          </div>

          <!-- Timeline -->
          <div class="space-y-4 pl-2">
            <div v-for="(event, idx) in dayData.events" :key="idx" class="relative pl-6 border-l-2 border-stone-200 last:border-l-0 pb-6 last:pb-0">
              <!-- Dot -->
              <div class="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-white border-2 border-stone-300 flex items-center justify-center">
                <div class="w-1.5 h-1.5 rounded-full bg-stone-400"></div>
              </div>
              
              <!-- Card -->
              <div class="bg-white rounded-xl p-4 shadow-[0_2px_8px_rgba(0,0,0,0.04)] border border-stone-100 active:scale-[0.99] transition-transform">
                <div class="flex justify-between items-start mb-2">
                  <div class="flex items-center gap-2">
                    <span class="inline-flex items-center justify-center w-8 h-8 rounded-full bg-stone-50 border border-stone-100">
                      <component :is="getCategoryIcon(event.category)" :size="16" :class="getCategoryColor(event.category)" />
                    </span>
                    <span class="text-sm font-semibold text-stone-600 font-mono">{{ event.time }}</span>
                  </div>
                  <!-- Nav Button -->
                  <button 
                    @click="handleNav(event.location)"
                    class="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition-colors"
                  >
                    <Navigation :size="12" />
                    導航
                  </button>
                </div>

                <h4 class="text-lg font-bold text-stone-800 mb-1">{{ event.title }}</h4>
                <p class="text-sm text-stone-600 mb-3 leading-relaxed">{{ event.desc }}</p>

                <!-- Tags -->
                <div class="flex flex-wrap gap-2 mb-3">
                  <span 
                    v-for="(tag, tIdx) in event.tags" 
                    :key="tIdx"
                    class="text-[10px] px-2 py-1 rounded-md font-medium"
                    :class="tag.includes('必') || tag.includes('重要') ? 'bg-red-50 text-red-600' : 'bg-stone-100 text-stone-600'"
                  >
                    #{{ tag }}
                  </span>
                </div>

                <!-- Tips -->
                <div v-if="event.tips" class="bg-amber-50/50 rounded-lg p-3 text-xs text-amber-900/80 flex gap-2 items-start">
                  <Info :size="14" class="mt-0.5 shrink-0 text-amber-500" />
                  <span>{{ event.tips }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. Info Tab -->
      <div v-if="activeTab === 'info'" class="pt-4 pb-24 px-4 space-y-6">
        <!-- Flight Card -->
        <div class="bg-white rounded-2xl p-5 shadow-sm border border-stone-100">
          <div class="flex items-center gap-2 mb-4 text-stone-800">
            <Plane class="text-sky-500" :size="20" />
            <h3 class="font-bold text-lg">航班資訊</h3>
          </div>
          <div class="space-y-4">
            <div class="flex justify-between items-center p-3 bg-stone-50 rounded-xl">
              <div>
                <div class="text-xs text-stone-500 mb-1">去程 (抵達)</div>
                <div class="font-mono font-bold text-stone-800">{{ tripInfo.flight.arrival.split(' ').pop() }}</div>
              </div>
              <div class="h-px w-12 bg-stone-300"></div>
              <div class="text-right">
                <div class="text-xs text-stone-500 mb-1">機場</div>
                <div class="font-bold text-stone-800">BKK</div>
              </div>
            </div>
            <div class="flex justify-between items-center p-3 bg-stone-50 rounded-xl">
              <div>
                <div class="text-xs text-stone-500 mb-1">回程 (起飛)</div>
                <div class="font-mono font-bold text-stone-800">{{ tripInfo.flight.departure.split(' ').pop() }}</div>
              </div>
              <div class="h-px w-12 bg-stone-300"></div>
              <div class="text-right">
                <div class="text-xs text-stone-500 mb-1">機場</div>
                <div class="font-bold text-stone-800">BKK</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Hotel Card -->
        <div class="bg-white rounded-2xl p-5 shadow-sm border border-stone-100">
          <div class="flex items-center gap-2 mb-4 text-stone-800">
            <Hotel class="text-indigo-500" :size="20" />
            <h3 class="font-bold text-lg">住宿資訊</h3>
          </div>
          <div class="mb-3">
            <div class="font-bold text-stone-800 mb-1">{{ tripInfo.hotel.name }}</div>
            <div class="text-sm text-stone-500 flex items-start gap-1">
              <MapPin :size="14" class="mt-0.5 shrink-0" />
              {{ tripInfo.hotel.note }}
            </div>
          </div>
          <button 
            @click="handleNav(tripInfo.hotel.address)"
            class="flex items-center gap-1 text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full hover:bg-blue-100 transition-colors"
          >
            <Navigation :size="12" />
            導航
          </button>
        </div>

        <!-- Emergency Card -->
        <div class="bg-rose-50 rounded-2xl p-5 shadow-sm border border-rose-100">
          <div class="flex items-center gap-2 mb-4 text-rose-800">
            <AlertCircle class="text-rose-500" :size="20" />
            <h3 class="font-bold text-lg">緊急聯絡</h3>
          </div>
          <div class="space-y-3">
            <div v-for="(item, idx) in tripInfo.emergency" :key="idx" class="flex justify-between items-center bg-white/60 p-3 rounded-xl">
              <span class="text-rose-900 font-medium text-sm">{{ item.label }}</span>
              <a :href="`tel:${item.number}`" class="flex items-center gap-1 text-rose-600 font-mono font-bold bg-white px-2 py-1 rounded-lg border border-rose-100 shadow-sm">
                <Phone :size="12" />
                {{ item.number }}
              </a>
            </div>
          </div>
        </div>
      </div>

      <!-- 3. Budget Tab (Firebase Enabled) -->
      <div v-if="activeTab === 'budget'" class="pt-4 pb-24 px-4">
        
        <!-- Loading Indicator -->
        <div v-if="!isFirebaseReady" class="flex items-center justify-center py-10 text-stone-400 gap-2">
          <Loader2 class="animate-spin" :size="20" />
          <span>正在同步雲端資料...</span>
        </div>

        <div v-else>
          <!-- Overview Card -->
          <div class="bg-stone-800 text-white rounded-2xl p-6 shadow-lg mb-6 relative overflow-hidden">
            <div class="relative z-10">
              <div class="flex justify-between items-start mb-2">
                <div class="text-stone-400 text-sm">總支出 (THB)</div>
                <div class="bg-stone-700/50 px-2 py-1 rounded-lg text-[10px] text-stone-300 flex items-center gap-1">
                  <Users :size="10" /> {{ members.length }} 人分擔
                </div>
              </div>
              <div class="text-4xl font-bold font-mono mb-4">฿{{ settlement.total.toLocaleString() }}</div>
              
              <!-- Settlement Bars -->
              <div class="bg-stone-700/50 rounded-xl p-3 space-y-2">
                <div class="flex justify-between text-xs text-stone-300 border-b border-stone-600 pb-2 mb-2">
                  <span>每人應付</span>
                  <span class="font-mono">฿{{ Math.round(settlement.perPerson).toLocaleString() }}</span>
                </div>
                <div v-for="(b, idx) in settlement.balances" :key="idx" class="flex justify-between items-center text-xs">
                  <span class="text-stone-200">{{ b.name }}</span>
                  <div class="flex items-center gap-2">
                    <span class="text-stone-400 text-[10px]">已付 ฿{{ b.paid }}</span>
                    <span class="font-bold font-mono px-1.5 py-0.5 rounded" 
                          :class="b.balance >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-rose-500/20 text-rose-400'">
                      {{ b.balance >= 0 ? `收 ฿${Math.round(b.balance)}` : `付 ฿${Math.round(Math.abs(b.balance))}` }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Member Management -->
          <div class="mb-6">
            <div class="flex items-center justify-between mb-3 px-1">
              <h3 class="text-lg font-bold text-stone-800">旅伴成員</h3>
              <button 
                @click="isAddingMember = !isAddingMember"
                class="text-xs text-blue-600 font-medium bg-blue-50 px-2 py-1 rounded-lg"
              >
                {{ isAddingMember ? '取消' : '+ 新增' }}
              </button>
            </div>
            
            <div class="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
              <div 
                v-for="(m, idx) in members" 
                :key="idx" 
                class="shrink-0 bg-white border border-stone-200 px-3 py-1.5 rounded-full text-sm text-stone-600 font-medium shadow-sm flex items-center gap-2"
              >
                <span>{{ m }}</span>
                <button 
                  @click="removeMember(m)" 
                  class="text-stone-400 hover:text-red-500 transition-colors"
                >
                  <Trash2 :size="14" />
                </button>
              </div>
              <div v-if="isAddingMember" class="flex items-center gap-2">
                 <input 
                   type="text" 
                   class="w-20 bg-white border border-blue-200 rounded-full px-3 py-1.5 text-sm outline-none focus:border-blue-400"
                   placeholder="名字"
                   v-model="newMemberName"
                   @keydown.enter="addMember"
                 />
                 <button @click="addMember" class="bg-blue-600 text-white p-1.5 rounded-full">
                   <Plus :size="14" />
                 </button>
              </div>
            </div>
          </div>

          <!-- Add Expense -->
          <h3 class="text-lg font-bold text-stone-800 mb-4 px-1">新增支出</h3>
          <div class="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm mb-8">
            <div class="flex flex-col gap-3">
              <div class="flex gap-2">
                <input 
                  type="text" 
                  placeholder="項目名稱" 
                  class="flex-1 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-stone-400 transition-colors"
                  v-model="newItem.title"
                />
                <input 
                  type="number" 
                  placeholder="金額" 
                  class="w-24 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-stone-400 transition-colors"
                  v-model="newItem.amount"
                />
              </div>
              
              <div class="flex items-center gap-2">
                <div class="text-xs text-stone-400 font-medium whitespace-nowrap pl-1">先付者:</div>
                <div class="flex-1 flex gap-2 overflow-x-auto no-scrollbar py-1">
                  <button
                    v-for="m in members"
                    :key="m"
                    @click="newItem.payer = m"
                    class="text-xs px-3 py-1.5 rounded-lg border transition-all whitespace-nowrap"
                    :class="newItem.payer === m ? 'bg-stone-800 text-white border-stone-800 shadow-md transform scale-105' : 'bg-white text-stone-500 border-stone-200 hover:border-stone-300'"
                  >
                    {{ m }}
                  </button>
                </div>
                <button 
                  @click="addBudgetItem"
                  class="bg-stone-800 text-white w-12 h-10 rounded-xl flex items-center justify-center active:scale-95 transition-transform shadow-lg ml-auto shrink-0"
                >
                  <Plus :size="20" />
                </button>
              </div>
            </div>
          </div>

          <!-- Expenses List -->
          <h3 class="text-lg font-bold text-stone-800 mb-4 px-1">支出明細</h3>
          <div class="space-y-3">
            <div v-for="item in items" :key="item.id" class="flex justify-between items-center bg-white p-4 rounded-xl border border-stone-100 shadow-sm">
              <div>
                <div class="text-stone-700 font-medium">{{ item.title }}</div>
                <div class="text-[10px] text-stone-400 flex items-center gap-1 mt-0.5">
                  <span class="bg-stone-100 px-1.5 rounded text-stone-500">{{ item.payer }} 先付</span>
                </div>
              </div>
              <div class="flex items-center gap-3">
                <span class="font-mono text-stone-900 font-bold">฿{{ item.amount }}</span>
                <button 
                  @click="removeBudgetItem(item.id)"
                  class="text-stone-300 hover:text-red-400 transition-colors"
                >
                  <Trash2 :size="16" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 4. Currency Tab -->
      <div v-if="activeTab === 'currency'" class="pt-4 pb-24 px-4">
        <!-- Converter Card -->
        <div class="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 mb-6">
          <div class="flex items-center gap-2 mb-6 text-stone-800">
            <RefreshCcw class="text-emerald-500" :size="20" />
            <h3 class="font-bold text-lg">匯率換算</h3>
          </div>

          <div class="space-y-4">
            <!-- Top Input (Defaults to THB) -->
            <div class="bg-stone-50 p-4 rounded-xl border border-stone-100 transition-colors">
              <label class="text-xs font-bold text-stone-400 mb-1 block">
                {{ isSwapped ? '台幣 (TWD)' : '泰銖 (THB)' }}
              </label>
              <div class="flex items-center gap-2">
                <span class="text-xl font-bold text-stone-400">{{ isSwapped ? '$' : '฿' }}</span>
                <input 
                  type="number" 
                  inputmode="decimal"
                  :value="isSwapped ? twd : thb"
                  @input="isSwapped ? handleTwdChange($event) : handleThbChange($event)"
                  class="w-full bg-transparent text-3xl font-mono font-bold text-stone-800 outline-none placeholder-stone-300"
                  placeholder="0"
                />
              </div>
            </div>

            <!-- Swap Icon -->
            <div class="flex justify-center -my-2 relative z-10">
              <button 
                @click="isSwapped = !isSwapped"
                class="bg-white p-2 rounded-full border border-stone-200 shadow-sm text-stone-400 hover:text-emerald-500 hover:border-emerald-200 transition-all active:scale-95 active:rotate-180"
              >
                <ArrowRightLeft :size="16" />
              </button>
            </div>

            <!-- Bottom Input (Defaults to TWD) -->
            <div class="bg-stone-50 p-4 rounded-xl border border-stone-100 transition-colors">
              <label class="text-xs font-bold text-stone-400 mb-1 block">
                {{ isSwapped ? '泰銖 (THB)' : '台幣 (TWD)' }}
              </label>
              <div class="flex items-center gap-2">
                <span class="text-xl font-bold text-stone-400">{{ isSwapped ? '฿' : '$' }}</span>
                <input 
                  type="number" 
                  inputmode="decimal"
                  :value="isSwapped ? thb : twd"
                  @input="isSwapped ? handleThbChange($event) : handleTwdChange($event)"
                  class="w-full bg-transparent text-3xl font-mono font-bold text-stone-800 outline-none placeholder-stone-300"
                  placeholder="0"
                />
              </div>
            </div>
          </div>

          <!-- Rate Setting -->
          <div class="mt-6 flex items-center justify-between bg-emerald-50/50 p-3 rounded-xl">
            <div class="flex items-center gap-2">
              <Banknote :size="16" class="text-emerald-600" />
              <span class="text-xs font-medium text-emerald-800">當前匯率 (1 THB =)</span>
            </div>
            <div class="flex items-center gap-1">
              <input 
                type="number" 
                step="0.01"
                v-model="rate"
                class="w-16 bg-white border border-emerald-200 rounded-lg px-2 py-1 text-right text-sm font-mono font-bold text-emerald-700 outline-none focus:border-emerald-400"
              />
              <span class="text-xs text-emerald-600">TWD</span>
            </div>
          </div>
        </div>

        <!-- Cheat Sheet -->
        <h3 class="text-lg font-bold text-stone-800 mb-4 px-1">常用金額速查</h3>
        <div class="grid grid-cols-2 gap-3">
          <button 
            v-for="amt in commonAmounts"
            :key="amt"
            @click="setCommonAmount(amt)"
            class="flex justify-between items-center bg-white p-3 rounded-xl border border-stone-100 shadow-sm active:scale-95 transition-transform"
          >
            <span class="font-mono font-bold text-stone-800">฿{{ amt }}</span>
            <span class="text-stone-400 text-sm">≈ ${{ (amt * rate).toFixed(0) }}</span>
          </button>
        </div>
      </div>

    </main>

    <!-- Bottom Navigation -->
    <nav class="fixed bottom-0 left-0 right-0 bg-white/90 backdrop-blur-lg border-t border-stone-200 pb-[env(safe-area-inset-bottom)] z-30">
      <div class="max-w-md mx-auto flex justify-around items-center h-16">
        <button 
          @click="activeTab = 'itinerary'"
          class="flex flex-col items-center gap-1 flex-1 h-full justify-center transition-colors"
          :class="activeTab === 'itinerary' ? 'text-stone-800' : 'text-stone-400'"
        >
          <MapPin :size="activeTab === 'itinerary' ? 24 : 22" :strokeWidth="activeTab === 'itinerary' ? 2.5 : 2" />
          <span class="text-[10px] font-medium">行程</span>
        </button>
        
        <button 
          @click="activeTab = 'currency'"
          class="flex flex-col items-center gap-1 flex-1 h-full justify-center transition-colors"
          :class="activeTab === 'currency' ? 'text-stone-800' : 'text-stone-400'"
        >
          <Calculator :size="activeTab === 'currency' ? 24 : 22" :strokeWidth="activeTab === 'currency' ? 2.5 : 2" />
          <span class="text-[10px] font-medium">匯率</span>
        </button>

        <button 
          @click="activeTab = 'budget'"
          class="flex flex-col items-center gap-1 flex-1 h-full justify-center transition-colors"
          :class="activeTab === 'budget' ? 'text-stone-800' : 'text-stone-400'"
        >
          <Wallet :size="activeTab === 'budget' ? 24 : 22" :strokeWidth="activeTab === 'budget' ? 2.5 : 2" />
          <span class="text-[10px] font-medium">預算</span>
        </button>

        <button 
          @click="activeTab = 'info'"
          class="flex flex-col items-center gap-1 flex-1 h-full justify-center transition-colors"
          :class="activeTab === 'info' ? 'text-stone-800' : 'text-stone-400'"
        >
          <Info :size="activeTab === 'info' ? 24 : 22" :strokeWidth="activeTab === 'info' ? 2.5 : 2" />
          <span class="text-[10px] font-medium">資訊</span>
        </button>
      </div>
    </nav>
  </div>
</template>

<style>
/* 隱藏滾動條的工具類 (Utility Class to hide scrollbar) */
.no-scrollbar::-webkit-scrollbar {
  display: none;
}
.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}
</style>