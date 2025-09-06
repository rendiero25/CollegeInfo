# 🚀 AUTO DEPLOY DEVELOPMENT MODE

## 🎯 **Cara Penggunaan**

### **1. Quick Start (Pilih Platform)**
```bash
npm run dev:auto
```
Script ini akan memberikan menu pilihan platform deployment.

### **2. Specific Platform**
```bash
# Auto-deploy ke CyberPanel
npm run dev:auto-cyber

# Auto-deploy ke Firebase
npm run dev:auto-firebase

# Manual watch mode
npm run dev:watch
```

### **3. Manual Deployment**
```bash
# Development biasa
npm run dev

# Deploy manual
npm run deploy:cyberpanel
npm run deploy:hosting
```

---

## ⚡ **How It Works**

### **File Watcher System**
- 🔍 **Monitors**: `src/` folder untuk semua perubahan
- 📁 **File Types**: `.js`, `.jsx`, `.ts`, `.tsx`, `.css`, `.scss`, `.json`
- ⏱️ **Delay**: 2-3 detik setelah perubahan terakhir
- 🚫 **Ignores**: `node_modules`, `dist`, `build`, `.git`

### **Auto-Deploy Process**
1. 📝 Deteksi perubahan file
2. ⏳ Wait 2-3 seconds (debounce)
3. 🏗️ `npm run build`
4. 📤 Deploy ke platform pilihan
5. ✅ Notifikasi sukses/error
6. 🔄 Kembali ke monitoring

---

## 🎛️ **Available Commands**

| Command | Description |
|---------|-------------|
| `npm run dev` | Development server normal |
| `npm run dev:auto` | Interactive platform selector |
| `npm run dev:auto-cyber` | Auto-deploy ke CyberPanel |
| `npm run dev:auto-firebase` | Auto-deploy ke Firebase |
| `npm run dev:watch` | Dev server + Firebase watcher |

---

## 🔧 **Configuration Files**

### **nodemon-deploy.json** (Firebase)
```json
{
  "watch": ["src/**/*"],
  "ext": "js,jsx,ts,tsx,css,scss,json",
  "delay": 2000,
  "exec": "npm run deploy:hosting"
}
```

### **nodemon-cyber.json** (CyberPanel)
```json
{
  "watch": ["src/**/*"],
  "ext": "js,jsx,ts,tsx,css,scss,json", 
  "delay": 3000,
  "exec": "npm run deploy:cyberpanel"
}
```

---

## 📊 **Workflow Example**

```
1. Run: npm run dev:auto-cyber
2. Choose CyberPanel deployment
3. Dev server starts at http://localhost:5173
4. File watcher starts monitoring src/
5. Edit src/components/App.jsx
6. After 3 seconds:
   - Auto build
   - Auto deploy to CyberPanel
   - See changes live on your domain
7. Continue coding...
```

---

## 💡 **Tips & Best Practices**

### **1. Development Workflow**
```bash
# Start auto-deploy mode
npm run dev:auto-cyber

# Make changes to your code
# Changes auto-deploy in 3 seconds
# Test on live site immediately
```

### **2. Multiple Platforms**
```bash
# Deploy to both Firebase and CyberPanel
# Option 3 in interactive menu
npm run dev:auto
```

### **3. Faster Development**
- 🔥 **Firebase**: Faster uploads (2 sec delay)
- 🛡️ **CyberPanel**: Slower uploads (3 sec delay)
- 📊 **Choose based on**: Your internet speed and testing needs

### **4. Debugging**
```bash
# If auto-deploy fails, check:
npm run build  # Manual build test
npm run deploy:cyberpanel  # Manual deploy test

# Check logs in terminal
# File watcher shows detailed logs
```

---

## 🆘 **Troubleshooting**

### **File Watcher Not Working**
```bash
# Reinstall dependencies
npm install

# Check file permissions
# Make sure src/ folder is accessible
```

### **Deploy Fails**
```bash
# Check build first
npm run build

# Test manual deploy
npm run deploy:cyberpanel

# Check server credentials in deploy-cyberpanel.bat
```

### **Too Many Deploys**
```bash
# Increase delay in nodemon config
# Edit nodemon-cyber.json
"delay": 5000  # 5 seconds instead of 3
```

---

## 🚀 **Advanced Features**

### **Custom Deploy Script**
Create custom script in `package.json`:
```json
"scripts": {
  "dev:custom": "concurrently \"npm run dev\" \"nodemon --config custom-config.json\""
}
```

### **Environment-Specific Deploy**
```bash
# Development
NODE_ENV=development npm run dev:auto

# Staging
NODE_ENV=staging npm run dev:auto
```

### **Multi-Site Deployment**
Edit `deploy-cyberpanel.bat` untuk multiple domains:
```batch
# Deploy to multiple sites
deploy-site1.bat
deploy-site2.bat
```
