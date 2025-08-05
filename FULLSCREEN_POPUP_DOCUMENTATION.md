# FullScreenPopup Component Documentation

## Overview
Komponen `FullScreenPopup` adalah pop-up dengan background black/80 full layar yang dapat digunakan untuk berbagai keperluan seperti modal, dialog, atau overlay konten.

## Features
✅ **Full Screen Background** - Background overlay black/80 yang menutupi seluruh layar
✅ **Responsive Design** - Berbagai ukuran popup (sm, md, lg, xl, full)
✅ **Keyboard Support** - Dapat ditutup dengan tombol Escape
✅ **Click Outside to Close** - Dapat ditutup dengan klik di area overlay
✅ **Body Scroll Lock** - Mencegah scroll background saat popup terbuka
✅ **Smooth Animations** - Transisi yang halus saat buka/tutup
✅ **Accessibility** - Support ARIA labels dan keyboard navigation
✅ **Customizable** - Berbagai opsi kustomisasi

## Installation & Usage

### Basic Usage
```jsx
import FullScreenPopup from './components/FullScreenPopup';

function MyComponent() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button onClick={() => setIsOpen(true)}>
                Open Popup
            </button>

            <FullScreenPopup
                isOpen={isOpen}
                onClose={() => setIsOpen(false)}
                title="My Popup Title"
            >
                <p>Popup content goes here...</p>
            </FullScreenPopup>
        </>
    );
}
```

## Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `isOpen` | `boolean` | `false` | Status apakah popup terbuka |
| `onClose` | `function` | **required** | Fungsi untuk menutup popup |
| `title` | `string` | `undefined` | Judul popup (opsional) |
| `children` | `ReactNode` | **required** | Konten popup |
| `size` | `string` | `'lg'` | Ukuran popup: `'sm'`, `'md'`, `'lg'`, `'xl'`, `'full'` |
| `showCloseButton` | `boolean` | `true` | Tampilkan tombol close di header |
| `closeOnOverlayClick` | `boolean` | `true` | Tutup popup saat klik overlay |
| `className` | `string` | `''` | Custom CSS class untuk container |

## Size Variants

### Small (`sm`)
- **Max Width**: `max-w-md` (28rem)
- **Use Case**: Konfirmasi, alert kecil
```jsx
<FullScreenPopup size="sm" title="Konfirmasi">
    <p>Apakah Anda yakin?</p>
</FullScreenPopup>
```

### Medium (`md`)
- **Max Width**: `max-w-2xl` (42rem)
- **Use Case**: Form sederhana, informasi
```jsx
<FullScreenPopup size="md" title="Edit Profile">
    <form>...</form>
</FullScreenPopup>
```

### Large (`lg`) - Default
- **Max Width**: `max-w-4xl` (56rem)
- **Use Case**: Form kompleks, tabel data
```jsx
<FullScreenPopup size="lg" title="Data Management">
    <div>Large content...</div>
</FullScreenPopup>
```

### Extra Large (`xl`)
- **Max Width**: `max-w-6xl` (72rem)
- **Use Case**: Dashboard, konten lebar
```jsx
<FullScreenPopup size="xl" title="Analytics Dashboard">
    <div>Extra wide content...</div>
</FullScreenPopup>
```

### Full Screen (`full`)
- **Dimensions**: `w-full h-full`
- **Use Case**: Image viewer, video player, immersive experience
```jsx
<FullScreenPopup size="full" title="Image Gallery">
    <div>Full screen content...</div>
</FullScreenPopup>
```

## Advanced Examples

### Confirmation Dialog
```jsx
<FullScreenPopup
    isOpen={showConfirm}
    onClose={() => setShowConfirm(false)}
    title="Konfirmasi Hapus"
    size="sm"
>
    <div className="text-center py-4">
        <FaExclamationTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
        <p className="mb-6">Apakah Anda yakin ingin menghapus item ini?</p>
        <div className="flex gap-3 justify-center">
            <button 
                onClick={() => setShowConfirm(false)}
                className="px-4 py-2 bg-gray-300 rounded"
            >
                Batal
            </button>
            <button 
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500 text-white rounded"
            >
                Hapus
            </button>
        </div>
    </div>
</FullScreenPopup>
```

### Settings Panel
```jsx
<FullScreenPopup
    isOpen={showSettings}
    onClose={() => setShowSettings(false)}
    title="Pengaturan"
    size="lg"
>
    <div className="space-y-6">
        <div>
            <h3 className="text-lg font-semibold mb-4">Notifikasi</h3>
            <div className="space-y-2">
                <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    Email notifications
                </label>
                <label className="flex items-center">
                    <input type="checkbox" className="mr-2" />
                    Push notifications
                </label>
            </div>
        </div>
        
        <div className="flex justify-end gap-3">
            <button 
                onClick={() => setShowSettings(false)}
                className="px-4 py-2 bg-gray-300 rounded"
            >
                Batal
            </button>
            <button 
                onClick={saveSettings}
                className="px-4 py-2 bg-blue-500 text-white rounded"
            >
                Simpan
            </button>
        </div>
    </div>
</FullScreenPopup>
```

### Image Viewer (Full Screen)
```jsx
<FullScreenPopup
    isOpen={showImage}
    onClose={() => setShowImage(false)}
    size="full"
    className="bg-black"
>
    <div className="h-full flex items-center justify-center p-8">
        <img 
            src={selectedImage} 
            alt="Preview"
            className="max-w-full max-h-full object-contain"
        />
    </div>
</FullScreenPopup>
```

### No Close Button (Forced Action)
```jsx
<FullScreenPopup
    isOpen={showMandatory}
    onClose={() => setShowMandatory(false)}
    title="Aksi Diperlukan"
    size="md"
    showCloseButton={false}
    closeOnOverlayClick={false}
>
    <div className="text-center py-6">
        <p className="mb-6">Anda harus menyelesaikan aksi ini sebelum melanjutkan.</p>
        <button 
            onClick={handleComplete}
            className="px-6 py-2 bg-blue-500 text-white rounded"
        >
            Selesaikan
        </button>
    </div>
</FullScreenPopup>
```

## Styling & Customization

### Custom Styling
```jsx
<FullScreenPopup
    isOpen={isOpen}
    onClose={onClose}
    title="Custom Styled Popup"
    className="border-4 border-blue-500"
>
    <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white p-6 rounded">
        Custom content with gradient background
    </div>
</FullScreenPopup>
```

### Override Background
```jsx
// Untuk background yang berbeda, bisa menggunakan CSS custom
<FullScreenPopup
    isOpen={isOpen}
    onClose={onClose}
    title="Custom Background"
    style={{
        background: 'rgba(255, 0, 0, 0.8)' // Red background instead of black
    }}
>
    <div>Content with red overlay</div>
</FullScreenPopup>
```

## Keyboard Shortcuts
- **Escape**: Menutup popup (jika `onClose` tersedia)

## Accessibility Features
- **Focus Management**: Focus akan kembali ke elemen yang membuka popup
- **ARIA Labels**: Tombol close memiliki `aria-label="Close popup"`
- **Keyboard Navigation**: Support navigasi keyboard
- **Screen Reader**: Compatible dengan screen reader

## Browser Support
- ✅ Chrome 60+
- ✅ Firefox 60+
- ✅ Safari 12+
- ✅ Edge 79+

## Performance Notes
- Komponen menggunakan conditional rendering untuk performa optimal
- Body scroll lock hanya aktif saat popup terbuka
- Event listeners ditambah/hapus secara otomatis

## Best Practices

1. **Always provide onClose**: Selalu sediakan fungsi `onClose` untuk UX yang baik
2. **Use appropriate size**: Pilih ukuran yang sesuai dengan konten
3. **Accessible content**: Pastikan konten dalam popup dapat diakses dengan keyboard
4. **Loading states**: Tampilkan loading state untuk aksi yang memerlukan waktu
5. **Error handling**: Handle error dengan graceful fallback

## Migration from Other Modals

### From React Modal
```jsx
// Before (react-modal)
<Modal
    isOpen={isOpen}
    onRequestClose={onClose}
    className="modal-content"
    overlayClassName="modal-overlay"
>
    Content
</Modal>

// After (FullScreenPopup)
<FullScreenPopup
    isOpen={isOpen}
    onClose={onClose}
    title="Title"
>
    Content
</FullScreenPopup>
```

### From Bootstrap Modal
```jsx
// Before (Bootstrap)
<div className="modal fade" tabIndex="-1">
    <div className="modal-dialog">
        <div className="modal-content">
            Content
        </div>
    </div>
</div>

// After (FullScreenPopup)
<FullScreenPopup
    isOpen={isOpen}
    onClose={onClose}
    title="Title"
    size="lg"
>
    Content
</FullScreenPopup>
```

## Files Created
- `src/components/FullScreenPopup.jsx` - Main component
- `src/components/PopupDemo.jsx` - Demo component with examples

## Status
🟢 **COMPLETE** - FullScreenPopup component ready for production use with comprehensive examples and documentation.
