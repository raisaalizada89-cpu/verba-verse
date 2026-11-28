# Verba & Verse 📖✨
### Interactive English Literature & Vocabulary Studio (CEFR B1–C2)

**Verba & Verse** is a modern web application designed for intermediate to advanced English learners. It blends illustrated literature with instant AI-powered lexical analysis, speech-assisted reading, vocabulary mastery tracking, and adaptive quiz challenges.

---

## 🚀 Əsas Xüsusiyyətlər (Features)

- **Google İlə Qeydiyyat və Giriş**: Google Identity Services (OAuth 2.0) vasitəsilə tək kliklə təhlükəsiz qeydiyyat və giriş.
- **İnteraktiv Hekayə Oxucusu**: B1-dən C2 səviyyəsinə qədər zəngin illüstrasiyalı ədəbi mətnlər.
- **Süni İntellekt Lüğəti (Gemini AI)**: Hər hansı sözə kliklədikdə kontekstə uyğun məna, fonetik transkripsiya (IPA), nümunə cümlə və sinonimlər.
- **Söz Xəzinəsi (Word Vault)**: Öyrəndiyiniz yeni sözləri yadda saxlayın və mənimsəmə statusunu izləyin.
- **Adaptiv Quiz Studiyası (Quiz Studio)**: Oxuduğunuz hekayələr və rastlaşdığınız sözlər əsasında biliklərinizi yoxlayın.
- **İstifadəçi Profili və Tərəqqi**: Oxuma statistikası, qazanılan təcrübə və tamamlanmış hekayələrin saxlanması.

---

## 🛠️ Texnologiyalar (Tech Stack)

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Motion
- **Backend**: Node.js, Express, TSX
- **AI & API**: Google Gemini AI (`@google/genai`), Free Dictionary API
- **Autentifikasiya**: Google Identity Services (GIS), Client-side JWT Verification

---

## ⚙️ Quraşdırma və İşə Salma (Setup & Installation)

### 1. Repozitoriyanı klonlayın:
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
cd "web app"
```

### 2. Asılılıqları quraşdırın:
```bash
npm install --legacy-peer-deps
```

### 3. Ətraf mühit dəyişənlərini (`.env`) təyin edin:
`.env.example` faylının nüsxəsini yaradıb adını `.env` qoyun və lazımi açarları yazın:

```env
PORT=3000
GEMINI_API_KEY="Sizin_Gemini_API_Açarınız"
VITE_GOOGLE_CLIENT_ID="Sizin_Google_OAuth_Client_ID.apps.googleusercontent.com"
```

### 4. Tətbiqi işə salın:
```bash
npm run dev
```

Tətbiq brauzerinizdə `http://localhost:3000` ünvanında açılacaqdır.

---

## 🔐 Google OAuth Tənzimləməsi

Google ilə qeydiyyatın işləməsi üçün [Google Cloud Console](https://console.cloud.google.com/apis/credentials) daxilində:
1. **OAuth 2.0 Client ID (Web Application)** yaradın.
2. **Authorized JavaScript origins** bölməsinə tətbiqin domenini əlavə edin (məsələn: `http://localhost:3000`).
3. Əldə etdiyiniz Client ID-ni `.env` faylında `VITE_GOOGLE_CLIENT_ID` parametrinə yazın.

---

## 📄 Lisenziya
MIT License.
