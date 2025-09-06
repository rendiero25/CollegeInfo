# 🛡️ CYBERPANEL HOSTING - Auto Deploy Guide

## 🚀 **Setup Otomatis untuk CyberPanel (5 menit)**

### **1. Persiapan SSH Key (Sekali saja)**
```bash
# Generate SSH key (jika belum punya)
ssh-keygen -t rsa -b 4096 -C "your-email@example.com"

# Copy public key ke server
ssh-copy-id username@your-server-ip

# Test koneksi
ssh username@your-server-ip
```

### **2. Konfigurasi Script**
Edit `deploy-cyberpanel.bat` atau `deploy-cyberpanel.sh`:
```bash
set SERVER_IP=123.456.789.012        # IP server CyberPanel Anda
set USERNAME=your-username            # Username SSH Anda
set DOMAIN=yourdomain.com            # Domain website Anda
```

### **3. Deploy Otomatis**
```bash
# Windows
deploy-cyberpanel.bat

# Linux/Mac
chmod +x deploy-cyberpanel.sh
./deploy-cyberpanel.sh
```

---

## 🎯 **Struktur Folder CyberPanel**

CyberPanel menggunakan struktur folder ini:
```
/home/cyberpanel/public_html/
├── yourdomain.com/
│   ├── public_html/          ← Folder website Anda
│   ├── logs/
│   └── ssl/
└── anotherdomain.com/
```

Script akan otomatis upload ke: `/home/cyberpanel/public_html/yourdomain.com/public_html/`

---

## 🔧 **Metode Upload yang Didukung**

### **1. Rsync (Tercepat - Recommended)**
- Hanya upload file yang berubah
- Otomatis delete file lama
- Sangat efisien untuk update

### **2. SCP (Secure Copy)**
- Upload semua file
- Backup method jika rsync gagal
- Lebih lambat tapi reliable

### **3. SFTP (File Transfer)**
- Alternative method
- Good untuk koneksi yang tidak stabil

---

## 🚀 **Auto Deploy dengan File Watcher**

Untuk auto-deploy setiap kali ada perubahan code:

<function_calls>
<invoke name="create_file">
<parameter name="content">@echo off

echo 🔄 CYBERPANEL AUTO WATCHER
echo ============================
echo Watching for file changes and auto-deploying...
echo Press Ctrl+C to stop

:WATCH_LOOP
    echo 📊 Checking for changes...
    
    :: Simple file change detection (you can use more sophisticated tools)
    timeout /t 30 /nobreak >nul
    
    :: Check if src folder modified in last 30 seconds
    forfiles /p src /m *.* /c "cmd /c echo @path" /d -1 >nul 2>&1
    
    if %errorlevel% equ 0 (
        echo 🔄 Changes detected! Building and deploying...
        call deploy-cyberpanel.bat
        echo ⏰ Waiting 30 seconds before next check...
    )
    
goto WATCH_LOOP
