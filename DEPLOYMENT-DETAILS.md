# 🔧 Ultra-Detaljerad Deploy Guide till Render.com

Denna guide guidar dig **steg-för-steg** med exakta klick, menyalternativ och vad du bör se på skärmen.

---

## 📋 Del 0: Förutsättningar

Innan du börjar behöver du:
- [ ] Ett GitHub-konto (https://github.com)
- [ ] Git installerat lokalt (`git --version` i terminalen)
- [ ] Projektet lokalt (som du redan har)

---

## 🟢 Del 1: MongoDB Atlas - Skapa din databas (Gratis)

### Steg 1.1: Registrera konto

1. Öppna webbläsaren och gå till: **https://www.mongodb.com/cloud/atlas/register**
2. Fyll i formuläret:
   - **Username:** Välj ett användarnamn
   - **Email:** Ditt e-post
   - **Password:** Minst 8 tecken, stort/litet bokstav, siffra
3. Klicka **Create your free account**
4. Kontrollera din e-post och bekräfta med länken
5. Logga in på: **https://cloud.mongodb.com**

### Steg 1.2: Skapa first cluster

1. Efter inloggning ser du "Welcome to MongoDB Atlas"
2. Under "Quickstart Options" ser du 3 alternativ
3. Klicka på knappen: **Build a Database**
4. Du kommer till "Create Cluster" sidan

### Steg 1.3: Konfigurera cluster

Du ser nu "Create Cluster" formuläret. Följ dessa inställningar:

**Cloud Provider & Region:**
- Välj: **AWS** (Amazon Web Services)
- Region: **Ireland** eller **Frankfurt** (vilket som är tillgängligt)
- (Undvik USA-regioner för bättre latency från Europa)

**Cluster Spec:**
- Låt vara som standard
- Du ser: **M0 Sandbox** (detta är GRATIS)
- **Important:** Se att det står "FREE" eller "NO COST"

**Cluster Name:**
- Ändra till: `Cluster0` (eller vad du vill, behåll default)

### Steg 1.4: Skapa cluster

1. Scroll till botten av sidan
2. Klicka på lila knappen: **Create Cluster**
3. Du får se en "Building Cluster" animation
4. Vänta **2-5 minuter** medan cluster byggs
5. När det är klart ser du cluster med grön "Running" status

### Steg 1.5: Konfigurera åtkomst (Viktigt!)

När cluster är redo, titta på vänster meny. Du ser:
- Database
- Collections
- Search
- Performance
- ...
- **Security** ← Expandera denna

#### 1.5.1: Skapa databasanvändare

1. Under **Security**, klicka på: **Database Access**
2. Klicka på knappen: **+ ADD NEW DATABASE USER**
3. Fyll i:
   - **Authentication Method:** Password (default)
   - **Username:** `qradmin` (eller vad du vill)
   - **Password:** Klicka **Autogenerate Secure Password**
   - ⚠️ **KOPIERA OCH SPARA LÖSENORDET NU!** (Du kan inte se det senare)
   - Spara i en anteckningsfil
4. Under **Database User Privileges:**
   - Välj: **Read and write to any database**
5. Scroll ner och klicka: **Add User**

#### 1.5.2: Tillåt åtkomst från alla IP:er

1. Under **Security**, klicka på: **Network Access**
2. Klicka på knappen: **ADD IP ADDRESS**
3. I dialogrutan, klicka på: **Allow Access from Anywhere**
   - Detta sätter IP till: `0.0.0.0/0`
4. Klicka: **Confirm**
5. Du bör nu se en post med status "待 Approving" som ändras till "Approved"

### Steg 1.6: Hämta Connection String

1. Klicka på **Database** i vänstermenyn
2. Klicka på knappen: **Connect**
3. I dialogen, välj: **Connect your application** (mitten alternativ)
4. Följ dessa steg i dialogen:

   **Driver:** Välj **Node.js** (klicka på ikonen)
   **Version:** Välj **3.6 or later** (default)

5. Du ser nu din connection string som ser ut så här:
   ```
   mongodb+srv://qradmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

6. **Viktig!** Byt ut `<password>` med det lösenord du sparade tidigare
   - Exempel: `mongodb+srv://qradmin:MyS3cur3P@ss!@cluster0.abc123.mongodb.net/?retryWrites=true&w=majority`

7. **Lägg till databasnamnet** före `?retryWrites`:
   ```
   mongodb+srv://qradmin:MyS3cur3P@ss!@cluster0.abc123.mongodb.net/qr-tagging-system?retryWrites=true&w=majority
   ```

8. ⚠️ **KOPIERA HELA CONNECTION STRINGEN** och spara den!

---

## 🟠 Del 2: GitHub Repository

### Steg 2.1: Initiera Git lokalt

Öppna **Command Prompt** (eller PowerShell) och kör:

```bash
cd C:\project\QRCODE
git init
git add .
git commit -m "Initial commit - QR Tagging System"
```

### Steg 2.2: Skapa repository på GitHub

1. Gå till: **https://github.com/new**
2. Fyll i:
   - **Repository name:** `qr-tagging-system`
   - **Description:** QR code tagging system with cloud management
   - **Visibility:** Public eller Private (valet är upp till dig)
   - ✗ **AVMARKERA** "Add a README file"
   - ✗ **AVMARKERA** "Add .gitignore"
   - ✗ **AVMARKERA** "Choose a license"
3. Klicka: **Create repository**

### Steg 2.3: Pusha till GitHub

Efter att repository skapades ser du instructions. Kopiera och kör:

```bash
git remote add origin https://github.com/DITT-ANVANDARNAMN/qr-tagging-system.git
git branch -M main
git push -u origin main
```

Byt ut `DITT-ANVANDARNAMN` mot ditt GitHub-användarnamn.

### Steg 2.4: Verifiera

1. Gå till ditt repository på GitHub
2. Du bör se alla projektfiler: `server/`, `client/`, `README.md`, `render.yaml`, etc.

---

## 🔵 Del 3: Render.com - Deploy Backend API

### Steg 3.1: Skapa Render konto

1. Gå till: **https://render.com/**
2. Klicka: **Get Started for Free** (ovan till höger)
3. Klicka: **Sign up with GitHub**
4. Du får en GitHub autoriseringsdialog:
   - Klicka: **Authorize Application**
5. Välj region: **Frankfurt** (eller närmast dig)
6. Du nu i Render Dashboard

### Steg 3.2: Skapa Web Service (Backend)

1. I Dashboard, klicka på: **New +** (lila knapp)
2. Välj: **Web Service**

3. Du kommer till "Create Web Service" formuläret:

#### Konfigurera Web Service:

**1. Connect Git Repository:**
   - Under "Name", ändra till: `qr-tagging-api`
   - Under "Region", välj: **Frankfurt**
   - Under "Root Directory", skriv: `server`
   - Under "Environment", välj: **Node**
   - Under "Build Command", ändra till: `npm install`
   - Under **Start Command**, ändra till: `npm start`
   - Under "Instance Type", välj: **Free**

**2. Advanced inställningar:**
   - Klicka på **Advanced** för att expandera
   - Scroll till **Health Check Path**, skriv: `/api/health`
   - **Health Check Timeout:** Låt vara 10 sekunder

### Steg 3.3: Lägg till Environment Variables

1. I samma formulär, scroll till: **Environment Variables**
2. Klicka: **Add Environment Variable**
3. Lägg till dessa **en och en**:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `PORT` | `10000` |
| `JWT_SECRET` | (se nedan) |
| `MONGODB_URI` | (se nedan) |
| `FRONTEND_URL` | (lämna tom tills steg 4) |

**För JWT_SECRET:**
- Klicka på **Generate** (för att skapa ett säkert lösenord)
- Eller skriv ett eget, t.ex.: `min-sup3rs3kreT-nyckel-2026!`

**För MONGODB_URI:**
- Klistra in den connection string du sparade från MongoDB Atlas
- Exempel: `mongodb+srv://qradmin:MyS3cur3P@ss!@cluster0.abc123.mongodb.net/qr-tagging-system?retryWrites=true&w=majority`

**För FRONTEND_URL:**
- Lämna den **TOM** just nu
- Vi fyller i den efter att frontend är deployed

### Steg 3.4: Deploya Backend

1. Scroll till botten av formuläret
2. Klicka på den lila knappen: **Create Web Service**
3. Du kommer till "Deploy" sidan med live logs
4. Du ser nu bygget ske:
   ```
   Cloning repository...
   Installing dependencies...
   npm install
   ✓ XX packages installed
   ```

5. Vänta **3-5 minuter**
6. När det är klart ser du:
   - Status: **Live** (grön)
   - En URL liknande: `https://qr-tagging-api-xxxx.onrender.com`

7. ⚠️ **KOPIERA DENNA URL!** (vi behöver den senare)

### Steg 3.5: Verifiera Backend

1. Öppna backend URL:en i webbläsaren med `/api/health`:
   ```
   https://qr-tagging-api-xxxx.onrender.com/api/health
   ```
2. Du bör se:
   ```json
   {
     "status": "ok",
     "timestamp": "2026-06-05T...",
     "environment": "production"
   }
   ```
3. Om du ser detta = ✅ Backend fungerar!

---

## 🟣 Del 4: Render.com - Deploy Frontend

### Steg 4.1: Skapa Static Site

1. Gå tillbaka till Render Dashboard
2. Klicka: **New +** → **Static Site**

### Steg 4.2: Konfigurera Static Site

1. **Connect Git Repository:**
   - Sök efter ditt repository: `qr-tagging-system`
   - Klicka på det för att välja

2. **Fyll i konfigurationen:**

| Fält | Värde |
|------|-------|
| **Name** | `qr-tagging-frontend` |
| **Region** | Frankfurt (samma som backend!) |
| **Root Directory** | `client` |
| **Build Command** | `npm install && npm run build` |
| **Publish Directory** | `build` |
| **Instance Type** | Free |

### Steg 4.3: Lägg till Environment Variable

1. Under **Environment Variables**, klicka: **Add Environment Variable**
2. Lägg till:

| Key | Value |
|-----|-------|
| `REACT_APP_API_URL` | `https://qr-tagging-api-xxxx.onrender.com` |

⚠️ Byt ut URL:en med **din** backend URL från Steg 3.4!

### Steg 4.4: Deploya Frontend

1. Scroll till botten
2. Klicka: **Create Static Site**
3. Vänta på bygget (**2-4 minuter**)
4. När det är klart:
   - Status: **Live** (grön)
   - URL liknande: `https://qr-tagging-frontend-xxxx.onrender.com`

5. ⚠️ **KOPIERA FRONTEND URL:EN!**

### Steg 4.5: Uppdatera Backend CORS

Nu måste vi berätta för backend vilken frontend som får ansluta:

1. I Render Dashboard, klicka på: **qr-tagging-api** (din backend tjänst)
2. Gå till fliken: **Environment**
3. Hitta raden med key: **FRONTEND_URL**
4. Klicka på penna-ikonen för att redigera
5. Sätt värdet till din frontend URL:
   ```
   https://qr-tagging-frontend-xxxx.onrender.com
   ```
6. Klicka: **Save Changes**
7. Backend restartar automatiskt (tar 1-2 minuter)

---

## 🟡 Del 5: Testa och Verifiera

### Test 5.1: Öppna Frontend

1. Öppna din frontend URL i webbläsaren:
   ```
   https://qr-tagging-frontend-xxxx.onrender.com
   ```
2. Du bör se **inloggningssidan** med QR-kod ikonen

### Test 5.2: Logga in

1. Fyll i:
   - **Email:** `admin@qrsystem.com`
   - **Password:** `admin123`
2. Klicka: **Sign In**
3. Du bör nu se **Dashboard**

### Test 5.3: Skapa QR kod

1. Klicka i sidomenyn: **QR Codes**
2. Klicka: **New QR Code**
3. Fyll i formuläret:
   - **Name:** `Min första QR`
   - **URL:** `https://www.example.com`
4. Klicka: **Create QR Code**
5. Du bör se en ny QR-kod kort på skärmen

### Test 5.4: Testa QR-koden

1. På QR-kod kortet, klicka: **Open**
2. Detta öppnar URL:en i ny flik
3. Om du får redirected till example.com = ✅ Fungerar!

### Test 5.5: Testa Användarhantering (Admin)

1. Klicka i sidomenyn: **Users**
2. Klicka: **Add User**
3. Fyll i:
   - **Name:** `Test Användare`
   - **Email:** `test@example.com`
   - **Password:** `test123`
   - **Role:** `User`
4. Klicka: **Create User**
5. Du bör se den nya användaren i tabellen

---

## 🎯 Sammanfattning av URL:er

| Tjänst | URL |
|--------|-----|
| **Frontend** | `https://qr-tagging-frontend-xxxx.onrender.com` |
| **Backend API** | `https://qr-tagging-api-xxxx.onrender.com` |
| **API Health** | `https://qr-tagging-api-xxxx.onrender.com/api/health` |
| **MongoDB Atlas** | `https://cloud.mongodb.com/` |
| **Render Dashboard** | `https://dashboard.render.com/` |

Spara dessa URL:er!

---

## 🔄 Hur man uppdaterar koden

Nästa gång du vill göra ändringar:

```bash
# 1. Gör ändringar lokalt i koden
# 2. Testa lokalt
cd server && npm run dev
# (i annan terminal)
cd client && npm start

# 3. När allt fungerar, commita
cd C:\project\QRCODE
git add .
git commit -m "Beskriv din ändring"
git push
```

Render kommer **automatiskt** att:
- Se att ny kod pushats till GitHub
- Rebuilda backend och frontend
- Deploya nya versionen

Tar normalt **3-5 minuter** från push till live.

---

## ⚠️ Vanliga Problem och Lösningar

### Problem 1: "MongoDB connection timeout"

**Lösning:**
1. Gå till MongoDB Atlas → Network Access
2. Kontrollera att `0.0.0.0/0` finns
3. Gå till Database Access
4. Kontrollera att användaren finns och har rätt lösenord
5. I Render → qr-tagging-api → Environment
6. Kontrollera att `MONGODB_URI` är korrekt

### Problem 2: "CORS error" i webbläsaren

**Lösning:**
1. I Render → qr-tagging-api → Environment
2. Kontrollera `FRONTEND_URL` stämmer EXAKT med frontend URL
3. Klicka **Save Changes** (triggerar restart)
4. Vänta 2 minuter

### Problem 3: Frontend visar "Cannot connect"

**Lösning:**
1. I Render → qr-tagging-frontend → Environment
2. Kontrollera `REACT_APP_API_URL` pekar på backend
3. I frontend, klicka **Manual Deploy** → **Clear cache & build**
4. Vänta på rebuild

### Problem 4: "Service is sleeping" (Gratis plan)

Detta är **normalt**! På gratisplanen:
- Servicen "sover" efter 15 minuters inaktivitet
- Första requesten efter sömn tar **30-60 sekunder**
- Efter första requesten är den snabb igen

**Lösning:** Inget att göra, detta är förväntat beteende.
För att undvika, uppgradera till betald plan ($7/mån).

### Problem 5: Git push misslyckas

**Lösning:**
```bash
# Kontrollera att du har rätt remote
git remote -v

# Om fel URL, ändra:
git remote set-url origin https://github.com/DITT-ANVANDARNAMN/qr-tagging-system.git

# Försök igen:
git push -u origin main
```

---

## 💡 Tips

### Se logs i realtid:
1. Gå till Render Dashboard
2. Klicka på tjänsten (backend eller frontend)
3. Fliken: **Logs**
4. Här ser du all aktivitet

### Rollback till tidigare version:
1. Render Dashboard → Tjänsten
2. Fliken: **Events**
3. Klicka på en tidigare deployment
4. Klicka: **Manual Deploy**

### Miljövariabler - Säkerhet:
- **Aldrig** commit:a `.env` filer till Git
- **Aldrig** skriv in lösenord i koden
- Använd Render's Environment Variables

---

## 📞 Support

- **Render Support:** https://render.com/contact
- **MongoDB Support:** https://support.mongodb.com/
- **GitHub Issues:** Skapa issue i ditt repository

---

## ✅ Checklist

Använd denna checklista när du deploys:

- [ ] MongoDB Atlas konto skapat
- [ ] Cluster skapat (M0 Sandbox)
- [ ] Database användare skapad
- [ ] Network Access (0.0.0.0/0) konfigurerad
- [ ] Connection String sparad
- [ ] GitHub repository skapat
- [ ] Kod pushad till GitHub
- [ ] Render konto skapat
- [ ] Backend Web Service skapad
- [ ] Backend Environment Variables inställda
- [ ] Backend deployed och Live
- [ ] Backend /api/health returnerar "ok"
- [ ] Frontend Static Site skapad
- [ ] Frontend REACT_APP_API_URL inställd
- [ ] Frontend deployed och Live
- [ ] Backend FRONTEND_URL uppdaterad
- [ ] Inloggning fungerar
- [ ] QR-kod skapande fungerar
- [ ] QR-kod redirect fungerar
- [ ] Användarhantering fungerar

När alla rader är bockade = **Du är live! 🎉**
