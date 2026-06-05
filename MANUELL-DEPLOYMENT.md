# 🚀 Manuell Deployment till Render.com

## 📋 Checklista - Följ dessa steg i ordning

---

## 🔵 STEG 1: Skapa MongoDB Atlas (Databas)

### 1.1 Registrera konto
- Gå till: **https://www.mongodb.com/cloud/atlas/register**
- Fyll i formuläret och klicka **Create your free account**
- Kontrollera din e-post och bekräfta

### 1.2 Skapa cluster
- Logga in på: **https://cloud.mongodb.com**
- Klicka: **Build a Database** → **Create Cluster**
- Välj: **AWS** → **Ireland** eller **Frankfurt**
- Klicka: **Create Cluster** (M0 Sandbox = GRATIS)
- Vänta 2-5 minuter

### 1.3 Konfigurera åtkomst
- Klicka **Security** → **Database Access** → **+ ADD NEW DATABASE USER**
  - Username: `qradmin`
  - Password: Klicka **Autogenerate** och **SPARA LÖSENORDET!**
  - Välj: **Read and write to any database**
  - Klicka: **Add User**

- Klicka: **Network Access** → **ADD IP ADDRESS** → **Allow Access from Anywhere**
  - Klicka: **Confirm**

### 1.4 Hämta Connection String
- Klicka: **Database** → **Connect** → **Connect your application**
- Välj Driver: **Node.js** → Version: **3.6 or later**
- Kopiera connection stringen
- Byt ut `<password>` med ditt lösenord
- Lägg till `/qr-tagging-system` före `?retryWrites`
- **SPARA DEN HÄR!** Den ser ut så här:
  ```
  mongodb+srv://qradmin:DITTLOSSENORD@cluster0.xxxxx.mongodb.net/qr-tagging-system?retryWrites=true&w=majority
  ```

---

## 🟠 STEG 2: Skapa GitHub Repository

### 2.1 Skapa repository
- Gå till: **https://github.com/new**
- Repository name: `qr-tagging-system`
- Visibility: **Public** eller **Private**
- ✗ Avmarkera allt (README, .gitignore, license)
- Klicka: **Create repository**

### 2.2 Ladda upp koden
- På repositoriesidan, klicka: **uploading an existing file**
- Dra **ALLA** filer och mappar från `C:\project\QRCODE`:
  - `server/` mapp
  - `client/` mapp
  - `README.md`
  - `DEPLOYMENT.md`
  - `DEPLOYMENT-DETAILS.md`
  - `render.yaml`
  - `.env.example`
  - `.gitignore`
- ⚠️ **ICKE** ladda upp: `node_modules/` eller `.env` filer
- Scroll ner och klicka: **Commit changes**

### 2.3 Verifiera
- Gå tillbaka till repositoryt
- Du bör se alla filer och mappar

---

## 🟣 STEG 3: Skapa Render.com Konto

- Gå till: **https://render.com/**
- Klicka: **Get Started for Free**
- Klicka: **Sign up with GitHub**
- Klicka: **Authorize Application**
- Välj region: **Frankfurt**

---

## 🔵 STEG 4: Deploy Backend API

### 4.1 Skapa Web Service
- I Render Dashboard, klicka: **New +** → **Web Service**
- Sök och välj ditt repository: `qr-tagging-system`

### 4.2 Konfigurera
- **Name:** `qr-tagging-api`
- **Region:** Frankfurt
- **Root Directory:** `server`
- **Environment:** Node
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Instance Type:** Free
- Klicka: **Advanced** → **Health Check Path:** `/api/health`

### 4.3 Environment Variables
Klicka **Add Environment Variable** för var och en:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `JWT_SECRET` | `min-sup3rs3kreT-nyckel-2026!` (eller skapa egen) |
| `MONGODB_URI` | (klistra in din MongoDB connection string) |
| `FRONTEND_URL` | (lämna tom tills senare) |

### 4.4 Deploya
- Klicka: **Create Web Service**
- Vänta 3-5 minuter
- När status är **Live**, kopiera URL:en
- **SPARA:** `https://qr-tagging-api-xxxx.onrender.com`

### 4.5 Testa
- Öppna: `https://qr-tagging-api-xxxx.onrender.com/api/health`
- Bör visa: `{"status":"ok",...}`

---

## 🟢 STEG 5: Deploy Frontend

### 5.1 Skapa Static Site
- I Render Dashboard, klicka: **New +** → **Static Site**
- Välj ditt repository: `qr-tagging-system`

### 5.2 Konfigurera
- **Name:** `qr-tagging-frontend`
- **Region:** Frankfurt
- **Root Directory:** `client`
- **Build Command:** `npm install && npm run build`
- **Publish Directory:** `build`
- **Instance Type:** Free

### 5.3 Environment Variable
| Key | Value |
|-----|-------|
| `REACT_APP_API_URL` | `https://qr-tagging-api-xxxx.onrender.com` |

### 5.4 Deploya
- Klicka: **Create Static Site**
- Vänta 2-4 minuter
- När status är **Live**, kopiera URL:en
- **SPARA:** `https://qr-tagging-frontend-xxxx.onrender.com`

---

## 🟡 STEG 6: Uppdatera Backend CORS

- Gå till: **qr-tagging-api** i Render Dashboard
- Klicka: **Environment** fliken
- Hitta `FRONTEND_URL` och redigera
- Sätt till: `https://qr-tagging-frontend-xxxx.onrender.com`
- Klicka: **Save Changes**
- Vänta 1-2 minuter (auto-restart)

---

## ✅ STEG 7: Testa!

### 7.1 Öppna Frontend
- Gå till: `https://qr-tagging-frontend-xxxx.onrender.com`
- Du bör se inloggningssidan

### 7.2 Logga in
- Email: `admin@qrsystem.com`
- Password: `admin123`
- Klicka: **Sign In**

### 7.3 Testa QR-kod
- Klicka: **QR Codes** → **New QR Code**
- Name: `Test QR`
- URL: `https://example.com`
- Klicka: **Create QR Code**
- Klicka: **Open** på QR-kortet
- Bör redirecta till example.com ✅

---

## 📝 Sammanfattning av dina URL:er

| Tjänst | URL |
|--------|-----|
| Frontend | `https://qr-tagging-frontend-xxxx.onrender.com` |
| Backend | `https://qr-tagging-api-xxxx.onrender.com` |
| MongoDB | `https://cloud.mongodb.com/` |
| Render | `https://dashboard.render.com/` |

**SPARA DENNA INFORMATION!**

---

## 🎉 KLART!

Din QR Tagging System är nu live på internet!

### Nästa gång du uppdaterar koden:
1. Gör ändringar lokalt
2. Testa lokalt
3. Uppdatera filerna på GitHub (dra och släpp)
4. Render deployar automatiskt!

---

## ⚠️ Om något inte fungerar

Titta i **DEPLOYMENT-DETAILS.md** för felsökning!
