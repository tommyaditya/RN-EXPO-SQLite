# 📝 React Native Todo App with Alarm & Custom Sounds

Aplikasi Todo List berbasis React Native dengan fitur alarm notification, custom sound, dan persistent storage menggunakan SQLite.

## 🌟 Fitur Utama

### ✅ **Todo Management**
- Create, Read, Update, Delete (CRUD) tasks
- Toggle status todo (done/undone)
- Filter tasks berdasarkan status (All/Pending/Done)
- Persistent storage dengan SQLite

### ⏰ **Alarm & Notifications**
- Set waktu mulai dan selesai untuk setiap task
- Daily repeating notifications
- Alarm indicator pada todo items
- Push notifications dengan sound dan vibration
- Test notification button untuk demo

### 🔊 **Custom Sound Settings**
- 5 pilihan suara alarm:
  - Default (system sound)
  - Good Morning Alarm
  - Motivational Alarm
  - Next
  - Brook Laugh (One Piece)
- Volume control (0-100%)
- Audio preview untuk setiap suara
- Settings per-task

### 🎨 **Modern UI/UX**
- Card-based design dengan shadows
- Gradient header dengan indigo theme
- Smooth animations
- Responsive layout
- Empty state illustrations
- Time display dengan Indonesian locale

---

## 🛠️ Tech Stack

### **Core**
- **React Native** `0.81.5` - Mobile framework
- **Expo** `~54.0.27` - Development platform
- **Expo Router** `~6.0.17` - File-based routing
- **TypeScript** - Type safety

### **Database & Storage**
- **expo-sqlite** `~16.0.10` - Local SQLite database
- Migration system untuk schema updates

### **Notifications**
- **expo-notifications** `~0.32.15` - Push notifications
- Local scheduled notifications
- Daily repeating alarms

### **Audio**
- **expo-av** `~16.0.8` - Audio playback untuk preview
- Custom sound files (.mp3)

### **UI Components**
- **@expo/vector-icons** `^15.0.3` - Ionicons
- **@react-native-community/slider** `5.0.1` - Volume control
- **react-native-safe-area-context** `~5.6.0` - Safe area handling

---

## 📁 Struktur Project

```
RN-EXPO-SQLite-NEW/
├── app/
│   ├── _layout.tsx                 # Root layout
│   ├── index.tsx                   # Entry point
│   ├── components/
│   │   ├── TodoList.tsx           # Main todo component
│   │   └── SoundSettingsModal.tsx # Sound settings modal
│   └── _services/
│       ├── todoService.ts         # Database CRUD operations
│       ├── notificationService.ts # Notification handling
│       └── soundService.ts        # Audio preview & sounds list
├── assets/
│   ├── images/                    # App images
│   └── sounds/                    # Custom alarm sounds
│       ├── Good Morning Alarm Tone.mp3
│       ├── Motivational Alarm.mp3
│       ├── Next.mp3
│       └── One Piece - Brook Laugh.mp3
├── package.json
├── app.json                       # Expo configuration
├── tsconfig.json                  # TypeScript config
└── README.md
```

---

## 🚀 Instalasi & Setup

### **Prerequisites**
- Node.js (v18 atau lebih baru)
- npm atau yarn
- Expo Go app di smartphone (untuk testing)
- Android Studio / Xcode (opsional, untuk emulator)

### **1. Clone Repository**
```bash
git clone <repository-url>
cd RN-EXPO-SQLite-NEW
```

### **2. Install Dependencies**
```bash
npm install
# atau
yarn install
```

### **3. Start Development Server**
```bash
npx expo start
```

### **4. Run on Device**

**Android (Expo Go):**
- Scan QR code dengan Expo Go app
- Atau tekan `a` untuk Android emulator

**iOS (Expo Go):**
- Scan QR code dengan Camera app
- Atau tekan `i` untuk iOS simulator (Mac only)

**Web:**
- Tekan `w` untuk browser

---

## 📱 Cara Menggunakan

### **1. Membuat Task Baru**
1. Ketik nama task di input field
2. Set waktu mulai (contoh: `22:00`)
3. Set waktu selesai (contoh: `06:00`)
4. Toggle "Aktifkan Alarm" jika ingin notifikasi
5. Tap "Suara Alarm" untuk memilih sound (opsional)
6. Tekan tombol `+` untuk menyimpan

### **2. Mengatur Sound Alarm**
1. Aktifkan alarm toggle
2. Tap button "Suara Alarm"
3. Pilih suara dari 5 pilihan
4. Atur volume dengan slider
5. Tap ▶️ untuk preview suara
6. Tap "Simpan"

### **3. Edit Task**
1. Tap icon ✏️ pada task
2. Ubah informasi yang diperlukan
3. Tap tombol ✓ untuk update

### **4. Toggle Status**
1. Tap checkbox di sebelah kiri task
2. Status berubah done/undone
3. Timestamp `finished_at` tercatat otomatis

### **5. Filter Tasks**
1. Gunakan chip filter di atas list:
   - **All** - Semua tasks
   - **Pending** - Tasks yang belum selesai
   - **Done** - Tasks yang sudah selesai

### **6. Test Notification**
1. Tap icon 🔔 di header (kanan atas)
2. Notification langsung muncul dengan sound
3. Berguna untuk testing permission dan sound

---

## 🗄️ Database Schema

```sql
CREATE TABLE todos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  text TEXT NOT NULL,
  done INTEGER NOT NULL DEFAULT 0,
  created_at DATETIME DEFAULT (datetime('now')),
  finished_at DATETIME,
  start_time TEXT,
  end_time TEXT,
  alarm_enabled INTEGER DEFAULT 0,
  start_notification_id TEXT,
  end_notification_id TEXT,
  alarm_sound TEXT DEFAULT 'default',
  alarm_volume REAL DEFAULT 1.0
);
```

### **Migration System**
Database otomatis update schema saat ada perubahan struktur tanpa kehilangan data.

---

## ⚠️ Limitasi & Known Issues

### **1. Expo Go Limitations**

#### **Scheduled Notifications Tanpa Sound (SDK 53+)**
- ✅ Notification **muncul** pada waktu yang dijadwalkan
- ❌ Sound **tidak diputar** di Expo Go
- ❌ Custom notification channel diabaikan

**Penjelasan:**
```
ERROR: expo-notifications: Android Push notifications 
functionality was removed from Expo Go with SDK 53
```

Sejak Expo SDK 53, scheduled local notifications di Expo Go sangat terbatas. Notification akan muncul tepat waktu, tapi **tanpa sound dan vibration penuh**.

#### **Solusi:**

**Option A: Test Button (Sudah tersedia)**
- Icon 🔔 di header untuk immediate notification
- Immediate notification **BERFUNGSI dengan sound** di Expo Go
- Gunakan ini untuk demo sound

**Option B: Development Build (Recommended untuk Production)**
```bash
# Install EAS CLI
npm install -g eas-cli

# Login ke Expo
eas login

# Configure project
eas build:configure

# Build development APK
eas build --profile development --platform android

# Install APK ke device
# Download dari expo.dev dashboard
```

Dengan development build:
- ✅ Scheduled notifications dengan sound **BEKERJA**
- ✅ Vibration bekerja
- ✅ Custom sound bisa digunakan
- ✅ Full native capabilities

---

### **2. Custom Sound Files**

**Status saat ini:**
- Sound files sudah di-bundle dalam app
- Preview sound **BEKERJA** di sound settings
- Scheduled notifications **TIDAK MEMUTAR** custom sound di Expo Go

**Untuk development build:**
```typescript
// Custom sounds akan bekerja dengan file mapping:
const soundMap = {
  'good-morning': 'good_morning_alarm_tone',
  'motivational': 'motivational_alarm',
  'next': 'next',
  'brook-laugh': 'one_piece_brook_laugh'
};
```

---

### **3. Volume Control**

Volume notification dikontrol oleh system settings, bukan app.

**User harus:**
- Settings → Sound → Notification Volume
- Pastikan tidak 0%
- Do Not Disturb mode OFF

---

## 🧪 Testing

### **Test Checklist:**

**✅ CRUD Operations**
- [x] Create todo
- [x] Read todos dari database
- [x] Update todo (edit)
- [x] Delete todo
- [x] Toggle done status

**✅ Time Features**
- [x] Set start time
- [x] Set end time
- [x] Display created_at
- [x] Display finished_at

**✅ Alarm System**
- [x] Enable/disable alarm
- [x] Schedule notifications
- [x] Cancel notifications on edit/delete
- [x] Daily repeat (notification muncul)
- [x] Test button dengan sound ✨

**✅ Sound Settings**
- [x] Modal UI
- [x] Volume control
- [x] Sound selection
- [x] Preview playback
- [x] Save preferences

**⚠️ Known Limitations (Expo Go)**
- [ ] Scheduled notification sound (requires dev build)
- [ ] Custom vibration patterns (requires dev build)

---

## 🐛 Troubleshooting

### **Notification tidak muncul?**

**Check:**
1. Permission granted? (App will request automatically)
2. Settings → Apps → Your App → Notifications → **ENABLED**
3. Do Not Disturb mode **OFF**
4. Time format correct? (HH:MM, contoh: `22:00`)

**Debug:**
```typescript
// Check scheduled notifications
import { getAllScheduledNotifications } from '../_services/notificationService';

const notifications = await getAllScheduledNotifications();
console.log('Scheduled:', notifications);
```

---

### **Sound tidak berbunyi?**

**Di Expo Go:**
- Scheduled notifications: Sound **TIDAK BEKERJA** (SDK 53+ limitation)
- Immediate notification (test button): Sound **BEKERJA** ✅

**Cek Volume:**
- Settings → Sound → Notification Volume → **Tidak 0%**
- Physical volume buttons
- Do Not Disturb → **OFF**

**Solusi:** Gunakan development build untuk scheduled sound.

---

### **Database error?**

**Clear dan reset:**
```bash
# Clear cache
npx expo start --clear

# Atau uninstall app dan reinstall
```

Database akan auto-recreate dengan migration system.

---

### **Preview sound tidak bekerja?**

**Check:**
```typescript
// Sound files must exist in assets/sounds/
assets/sounds/Good Morning Alarm Tone.mp3
assets/sounds/Motivational Alarm.mp3
assets/sounds/Next.mp3
assets/sounds/One Piece - Brook Laugh.mp3
```

**Debug:**
```typescript
import { previewSound } from '../_services/soundService';

try {
  await previewSound('good-morning', 1.0);
} catch (error) {
  console.error('Preview error:', error);
}
```

---

## 📝 Development Notes

### **Adding New Sound**

1. Add `.mp3` file ke `assets/sounds/`
2. Update `soundService.ts`:

```typescript
export const ALARM_SOUNDS: AlarmSound[] = [
  // ... existing sounds
  {
    id: 'new-sound',
    name: 'New Sound',
    file: require('../../assets/sounds/new-sound.mp3'),
    description: 'Deskripsi sound baru'
  }
];
```

---

### **Database Migration**

Tambah kolom baru tanpa data loss:

```typescript
// Di todoService.ts initDB()
const migrations = [
  'ALTER TABLE todos ADD COLUMN new_column TEXT;',
];
```

Migration akan otomatis apply saat app startup.

---

### **Modifying Notification**

```typescript
// notificationService.ts
export async function scheduleStartNotification(...) {
  const notificationId = await Notifications.scheduleNotificationAsync({
    content: {
      title: 'Custom Title',
      body: 'Custom Body',
      // Customize di sini
    },
    trigger: {
      hour: hours,
      minute: minutes,
      repeats: true,
    },
  });
}
```

---

## 🚀 Deployment

### **Build for Production**

```bash
# Android APK
eas build --platform android

# Android AAB (Google Play)
eas build --platform android --profile production

# iOS
eas build --platform ios
```

### **Configuration**

Update `app.json`:
```json
{
  "expo": {
    "name": "Your App Name",
    "slug": "your-app-slug",
    "version": "1.0.0",
    "icon": "./assets/icon.png",
    "notification": {
      "icon": "./assets/notification-icon.png",
      "color": "#6366f1"
    }
  }
}
```

---

## 📚 Resources

### **Documentation**
- [Expo Docs](https://docs.expo.dev/)
- [Expo Notifications](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- [Expo Router](https://expo.github.io/router/docs/)

### **Tools**
- [EAS Build](https://docs.expo.dev/build/introduction/)
- [Expo Dev Client](https://docs.expo.dev/develop/development-builds/introduction/)

---

## 🤝 Contributing

1. Fork the project
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Credits

**Developer:** [Your Name]

**Audio Assets:**
- Good Morning Alarm Tone
- Motivational Alarm
- Next
- One Piece - Brook Laugh

**Built with:**
- React Native
- Expo
- TypeScript
- SQLite

---

## 📞 Support

Jika ada pertanyaan atau issues:
1. Check [Troubleshooting](#-troubleshooting) section
2. Open an issue di GitHub
3. Contact: [tommyaditya132.com]

---

## 🎯 Future Enhancements

- [ ] Recurring tasks (weekly/monthly)
- [ ] Task categories/tags
- [ ] Dark mode support
- [ ] Task priority levels
- [ ] Search & sort functionality
- [ ] Export/import data
- [ ] Cloud sync
- [ ] Widget support
- [ ] Multiple alarm sounds per task
- [ ] Snooze functionality

---

**Made with ❤️ using React Native & Expo**
