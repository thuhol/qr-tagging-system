# 🚀 Deploy till Render.com - Steg-för-steg Guide

## Översikt

Detta guide visar hur du deployar QR Tagging System till Render.com med:
- **Backend API** → Web Service (Node.js)
- **Frontend** → Static Site (React)
- **Databas** → MongoDB Atlas (Gratis)

---

## 📋 Förberedelser

### 1. Skapa GitHub Repository

```bash
# I projektets rotmapp
git init
git add .
git commit -m "Initial commit - QR Tagging System"

# Skapa repository på GitHub och pusha
git remote add origin https://github.com/ditt-anvandarnamn/qr-tagging-system.git
git push -u origin main
```

### 2. Skapa MongoDB Atlas Konto (Gratis)

1. Gå till [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register)
2. Registrera ett konto
3. Skapa en **friklass** (M0 Sandbox)
   - Välj **AWS** som cloud provider
   - Välj **Frankfurt** eller **Ireland** som region (närmast Europa)
   - Klicka **Create**

4. Konfigurera databasåtkomst:
   - Gå till **Database Access** → **Add New Database User**
   - Skapa ett användarnamn och lösenord (spara dessa!)
   - Välj **Read and write to any database**

5. Konfigurera nätverksåtkomst:
   - Gå till **Network Access** → **Add IP Address**
   - Klicka **Allow Access from Anywhere** (0.0.0.0/0)
   - Klicka **Confirm**

6. Hämta Connection String:
   - Gå till **Database** → **Connect** → **Connect your application**
   - Kopiera connection stringen (ser ut så här):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
   - Byt ut `<username>` och `<password>` med dina uppgifter
   - Lägg till databasnamnet: `/qr-tagging-system?retryWrites=true&w=majority`

---

## 🎯 Deploy till Render.com

### Steg 1: Skapa Render Konto

1. Gå till [Render.com](https://render.com/)
2. Registrera med GitHub-kontot
3. Autorisera Render att läsa dina repositories

### Steg 2: Deploy Backend API

1. I Render Dashboard, klicka **New +** → **Web Service**

2. Anslut ditt GitHub repository:
   - **Name:** `qr-tagging-api`
   - **Region:** Frankfurt (eller närmast dig)
   - **Branch:** `main`
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Type:** Web Service
   - **Plan:** Free

3. Lägg till Environment Variables:
   ```
   NODE_ENV = production
   PORT = 10000
   JWT_SECRET = (klicka på Generate för att skapa ett säkert secret)
   MONGODB_URI = mongodb+srv://... (din MongoDB Atlas connection string)
   FRONTEND_URL = (lämna tom tills frontend är deployed)
   ```

4. Klicka **Create Web Service**

5. Vänta på att bygget ska slutföras (2-5 minuter)

6. När deployed, kopiera API URL:en (t.ex. `https://qr-tagging-api.onrender.com`)

### Steg 3: Deploy Frontend

1. I Render Dashboard, klicka **New +** → **Static Site**

2. Anslut ditt GitHub repository:
   - **Name:** `qr-tagging-frontend`
   - **Region:** Frankfurt (samma som backend)
   - **Branch:** `main`
   - **Root Directory:** `client`
   - **Build Command:** `npm install && npm run build`
   - **Publish Directory:** `build`
   - **Plan:** Free

3. Lägg till Environment Variables:
   ```
   REACT_APP_API_URL = https://qr-tagging-api.onrender.com
   ```
   (Använd API URL:en från Steg 2)

4. Klicka **Create Static Site**

5. Vänta på att bygget ska slutföras

6. När deployed, kopiera Frontend URL:en (t.ex. `https://qr-tagging-frontend.onrender.com`)

### Steg 4: Uppdatera Backend CORS

1. Gå till din **Backend Service** i Render
2. Gå till **Environment** fliken
3. Uppdatera `FRONTEND_URL` med frontend URL:en från Steg 3
4. Klicka **Save Changes** (tjänsten restartar automatiskt)

---

## ✅ Verifiera Deployment

### 1. Testa Backend API

Öppna i webbläsare:
```
https://qr-tagging-api.onrender.com/api/health
```

Ska returnera:
```json
{
  "status": "ok",
  "timestamp": "2025-01-XXTXX:XX:XX.XXXZ",
  "environment": "production"
}
```

### 2. Testa Frontend

Öppna frontend URL:en i webbläsaren:
```
https://qr-tagging-frontend.onrender.com
```

### 3. Testa Inloggning

- **Email:** admin@qrsystem.com
- **Lösenord:** admin123

### 4. Testa QR Kod Skapande

1. Logga in
2. Gå till "QR Codes"
3. Klicka "New QR Code"
4. Skapa en test QR kod
5. Testa att den fungerar genom att öppna:
   ```
   https://qr-tagging-api.onrender.com/qr/SHORT_CODE
   ```

---

## 🔧 Felavhjälpning

### Backend startar inte

Kontrollera logs i Render Dashboard:
- `MONGODB_URI` är korrekt inställd
- MongoDB Atlas har rätt IP whitelist (0.0.0.0/0)
- Databas användare har rätt behörigheter

### CORS fel

- Säkerställ att `FRONTEND_URL` i backend stämmer med frontend URL
- Restarta backend tjänsten efter att ha uppdaterat environment variables

### Frontend kan inte ansluta till backend

- Kontrollera att `REACT_APP_API_URL` är korrekt inställd
- Rebuild frontend efter att ha ändrat environment variables

### MongoDB connection timeout

- Kontrollera att MongoDB Atlas cluster är aktiv
- Verifiera att connection string har rätt databasnamn
- Kontrollera Network Access i MongoDB Atlas (0.0.0.0/0)

---

## 📊 Monitorering

### Render Dashboard

- **Logs:** Real-time logs för backend och frontend
- **Metrics:** CPU, Memory, Requests
- **Events:** Deployment history

### MongoDB Atlas

- **Metrics:** Connection count, storage, queries
- **Collections:** Se data direkt i MongoDB Compass

---

## 💰 Kostnader

| Tjänst | Plan | Kostnad |
|--------|------|---------|
| Render Backend | Free | Gratis (spinne down efter inaktivitet) |
| Render Frontend | Free | Gratis |
| MongoDB Atlas | M0 Sandbox | Gratis (512 MB) |

**Total kostnad: $0/månad** 🎉

---

## 🔄 Uppdateringar

När du gör förändringar i koden:

```bash
git add .
git commit -m "Beskrivning av ändring"
git push
```

Render kommer automatiskt att rebuild och deploy nya versionen!

---

## 📝 Viktiga URL:er

| Tjänst | URL |
|--------|-----|
| Frontend | `https://qr-tagging-frontend.onrender.com` |
| Backend API | `https://qr-tagging-api.onrender.com` |
| MongoDB Atlas | `https://cloud.mongodb.com/` |
| Render Dashboard | `https://dashboard.render.com/` |

---

## 🎉 Klart!

Din QR Tagging System är nu live på internet! 

Dela frontend URL:en med användare och låt dem börja skapa QR-koder.

**Behöver du hjälp?** Kontakta Render support eller MongoDB Atlas support.
