# QR Tagging System

Ett molnbaserat system för att skapa, hantera och spåra dynamiska QR-koder med användarhierarki.

## 🚀 Funktioner

- **Dynamiska QR-koder** - Skapa QR-koder som pekar till molnlagrade URL:er
- **Användarhantering** - Admin kan skapa och hantera användare
- **Scan-spårning** - Se hur många gånger en QR-kod har сканerats
- **Dashboard** - Översikt över alla QR-koder och statistik
- **QR-skanner** - Сканира QR-koder direkt i webbläsaren

## 🛠 Teknologi

| Komponent | Teknologi |
|-----------|-----------|
| Backend | Node.js + Express.js |
| Frontend | React + Bootstrap 5 |
| Databas | SQLite (bättre för prototyp/MongoDB för produktion) |
| Autentisering | JWT tokens |

## 📦 Installation

```bash
# Installera backend
cd server
npm install

# Installera frontend
cd ../client
npm install
```

## ▶️ Starta applikationen

```bash
# Terminal 1: Starta backend
cd server
npm start

# Terminal 2: Starta frontend
cd client
npm start
```

- Backend: http://localhost:3001
- Frontend: http://localhost:3000

## 🔑 Standardinloggning

- **Email:** admin@qrsystem.com
- **Lösenord:** admin123

## 📁 Projektstruktur

```
QRCODE/
├── server/                 # Backend API
│   ├── server.js          # Huvudserver med SQLite (utveckling)
│   ├── server.prod.js     # Production server med MongoDB
│   ├── database.js        # SQLite databas
│   ├── mongodb.js         # MongoDB modeller (Mongoose)
│   ├── auth.js           # JWT autentisering
│   └── package.json
├── client/                # React frontend
│   ├── public/
│   ├── src/
│   │   ├── api.js        # API klient
│   │   ├── context/      # React context (autentisering)
│   │   ├── components/   # Reanvändbara komponenter
│   │   ├── pages/        # Sidkomponenter
│   │   ├── App.js        # Huvudkomponent med routing
│   │   └── index.js
│   └── package.json
├── render.yaml           # Render.com konfiguration
├── .env.example          # Miljövariabler mall
├── DEPLOYMENT.md         # Deploy guide
└── README.md
```

## 🚀 Deployment till Render.com

För att deploya till molnet, följ guiden i [DEPLOYMENT.md](./DEPLOYMENT.md)

**Kort version:**
1. Skapa MongoDB Atlas konto (gratis)
2. Pusha koden till GitHub
3. Deploya till Render.com (backend + frontend)
4. Konfigurera environment variables

**Total kostnad: $0/månad** 🎉

---

## 🔒 Säkerhet

- JWT-baserad autentisering
- Admin → Användare hierarki
- Hashade lösenord (bcrypt)
- CORS och Helmet middleware

## 🎯 API Endpoints

### Autentisering
- `POST /api/auth/register` - Skapa användare (admin)
- `POST /api/auth/login` - Logga in

### QR-koder
- `GET /api/qrcodes` - Hämta alla QR-koder
- `POST /api/qrcodes` - Skapa QR-kod
- `PUT /api/qrcodes/:id` - Uppdatera QR-kod
- `DELETE /api/qrcodes/:id` - Ta bort QR-kod
- `PATCH /api/qrcodes/:id/toggle` - Aktivera/avaktivera
- `GET /api/qrcodes/:id/scans` - Hämta scanhistorik

### Användare (Admin)
- `GET /api/users` - Hämta alla användare
- `PUT /api/users/:id` - Uppdatera användare
- `DELETE /api/users/:id` - Ta bort användare

### Statistik
- `GET /api/stats` - Dashboard statistik

## 📱 Användning

1. Logga in med admin-konto
2. Skapa QR-koder från "QR Codes" sidan
3. Admin kan hantera användare från "Users" sidan
4. Se statistik på "Dashboard"
5. Сканира QR-koder med "Scanner"

---

Byggt med ❤️ av QR Tagging System Team
