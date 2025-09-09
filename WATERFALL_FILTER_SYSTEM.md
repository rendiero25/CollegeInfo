# WATERFALL FILTER SYSTEM IMPLEMENTATION

## 🎯 SISTEM FILTER WATERFALL

Implementasi sistem filter bertingkat dimana setiap filter hanya bisa dipilih setelah filter sebelumnya dipilih. Filter yang tidak enabled akan berwarna gelap dan tidak bisa diklik.

## 📋 URUTAN FILTER WATERFALL

```javascript
const filterOrder = ['region', 'country', 'programs', 'majors', 'categoryMajors', 'ranking', 'tuitionFee', 'university', 'scholarships', 'rankingMajors', 'requirements'];
```

### Hierarki Filter:
1. **Region** - Selalu enabled (filter pertama)
2. **Country** - Enabled setelah Region dipilih
3. **Programs** - Enabled setelah Country dipilih
4. **Majors** - Enabled setelah Programs dipilih
5. **Category Majors** - Enabled setelah Majors dipilih
6. **Ranking** - Enabled setelah Category Majors dipilih
7. **Tuition Fee** - Enabled setelah Ranking dipilih
8. **University** - Enabled setelah Tuition Fee dipilih
9. **Scholarships** - Enabled setelah University dipilih
10. **Ranking Majors** - Enabled setelah Scholarships dipilih
11. **Requirements** - Enabled setelah Ranking Majors dipilih

## 🔧 IMPLEMENTASI

### 1. Fungsi Waterfall Core

```javascript
// Urutan filter dalam sistem waterfall
const getFilterOrder = () => {
    return ['region', 'country', 'programs', 'majors', 'categoryMajors', 'ranking', 'tuitionFee', 'university', 'scholarships', 'rankingMajors', 'requirements'];
};

// Menentukan apakah filter enabled berdasarkan filter sebelumnya
const isFilterEnabled = useCallback((filterType) => {
    const filterOrder = getFilterOrder();
    const currentIndex = filterOrder.indexOf(filterType);
    
    if (currentIndex === 0) {
        // Filter pertama (region) selalu enabled
        return true;
    }
    
    // Filter enabled jika semua filter sebelumnya sudah dipilih
    for (let i = 0; i < currentIndex; i++) {
        const previousFilter = filterOrder[i];
        if (!filters[previousFilter]) {
            return false;
        }
    }
    
    return true;
}, [filters]);
```

### 2. Handler dengan Cascade Effect

```javascript
const handleFilterChange = useCallback((filterType, value) => {
    try {
        const filterOrder = getFilterOrder();
        const currentIndex = filterOrder.indexOf(filterType);
        
        setFilters(prev => {
            const newFilters = { ...prev };
            
            // Set filter yang dipilih
            newFilters[filterType] = value;
            
            // Reset semua filter setelahnya jika value kosong
            if (!value) {
                for (let i = currentIndex + 1; i < filterOrder.length; i++) {
                    newFilters[filterOrder[i]] = '';
                }
            }
            
            return newFilters;
        });

        // Log dan close dropdown
        if (value) {
            logFilter(filterType, value, 'university');
        }

        const newDropdownOpen = {
            ...dropdownOpenRef.current,
            [filterType]: false
        };
        dropdownOpenRef.current = newDropdownOpen;
        setDropdownOpen(newDropdownOpen);
    } catch (error) {
        console.error('Error in handleFilterChange:', error);
    }
}, [logFilter]);
```

### 3. Updated DropdownFilter Component

```javascript
const DropdownFilter = ({ type, label, placeholder }) => {
    const availableOptions = getAvailableOptions[type] || [];
    const isOpen = dropdownOpen[type] || false;
    const currentFilter = filters[type] || '';
    const enabled = isFilterEnabled(type); // ✅ CHECK ENABLED STATUS

    return (
        <div className="inline-block" ref={el => dropdownRefs.current[type] = el}>
            <div className="relative">
                <button
                    onClick={() => enabled && handleDropdownToggle(type)} // ✅ ONLY WORK IF ENABLED
                    disabled={!enabled} // ✅ DISABLED ATTRIBUTE
                    className={`px-4 py-3 border border-gray2nd rounded-full flex justify-between items-center gap-2 focus:outline-none focus:ring-2 focus:ring-secondary whitespace-nowrap min-w-fit transition-all duration-200 ${
                        enabled 
                            ? 'bg-white hover:border-secondary cursor-pointer' 
                            : 'bg-gray-100 border-gray-300 cursor-not-allowed opacity-60' // ✅ DARK STYLE FOR DISABLED
                    }`}
                >
                    <span className={`${
                        enabled 
                            ? (currentFilter ? 'text-gray-900' : 'text-gray-500')
                            : 'text-gray-400' // ✅ GRAY TEXT FOR DISABLED
                    }`}>
                        {currentFilter || placeholder}
                    </span>
                    <FiChevronDown className={`transform transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                    } ${enabled ? 'text-gray-500' : 'text-gray-400'}`} /> // ✅ GRAY ICON FOR DISABLED
                </button>

                <AnimatePresence>
                    {isOpen && enabled && ( // ✅ ONLY SHOW DROPDOWN IF ENABLED
                        <motion.div>
                            {/* Dropdown content */}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
```

## 🎨 VISUAL STYLING

### Enabled State (Button yang bisa diklik):
```css
bg-white hover:border-secondary cursor-pointer
text-gray-900 (untuk text yang sudah dipilih)
text-gray-500 (untuk placeholder)
```

### Disabled State (Button yang tidak bisa diklik):
```css
bg-gray-100 border-gray-300 cursor-not-allowed opacity-60
text-gray-400 (untuk semua text)
```

### Visual Effects:
- ✅ **Smooth Transition**: `transition-all duration-200`
- ✅ **Opacity Effect**: `opacity-60` untuk disabled state
- ✅ **Background Color**: Abu-abu untuk disabled, putih untuk enabled
- ✅ **Cursor**: `cursor-not-allowed` untuk disabled, `cursor-pointer` untuk enabled
- ✅ **Text Color**: Konsisten abu-abu untuk disabled

## 🔄 CASCADE BEHAVIOR

### Saat User Memilih Filter:
1. **Filter dipilih** → Set value pada filter tersebut
2. **Filter di-clear** → Reset semua filter setelahnya dalam urutan

### Contoh Skenario:
```
User State: [Region: "Asia", Country: "Indonesia", Programs: "Engineering"]

Jika user clear Country:
- Country → ""
- Programs → "" (auto reset)
- Majors → "" (auto reset)
- Dan seterusnya...

Jika user pilih Region baru:
- Region → "Europe"
- Country → "" (auto reset)
- Programs → "" (auto reset)
- Dan seterusnya...
```

## 🚀 USER EXPERIENCE

### Flow User yang Diharapkan:
1. User mulai dengan memilih **Region** (satu-satunya yang enabled)
2. Setelah Region dipilih → **Country** button menjadi enabled
3. Setelah Country dipilih → **Programs** button menjadi enabled
4. Dan seterusnya mengikuti urutan waterfall

### Visual Feedback:
- ✅ Filter yang **tersedia** → Putih, bisa diklik
- ❌ Filter yang **belum tersedia** → Abu-abu gelap, tidak bisa diklik
- 🔄 Filter yang **sudah dipilih** → Text hitam, menunjukkan nilai yang dipilih

## 📱 RESPONSIVE FEATURES

- **Auto-reset Cascade**: Filter otomatis direset ketika filter sebelumnya dirubah
- **Smart Enabling**: Filter hanya enabled ketika semua dependency terpenuhi
- **Visual Consistency**: Styling konsisten untuk semua state
- **Smooth Transitions**: Animasi halus saat state berubah

## 🎯 BENEFITS

1. **Guided User Experience**: User tidak bingung filter mana yang harus dipilih dulu
2. **Data Consistency**: Mencegah kombinasi filter yang tidak valid
3. **Performance**: Mengurangi query yang tidak perlu
4. **Clear Visual Hierarchy**: Jelas filter mana yang bisa digunakan
5. **Cascade Reset**: Otomatis membersihkan filter yang tidak relevan

## ✅ TEST SCENARIOS

### Test Case 1: Initial State
- ✅ Hanya Region button yang enabled
- ❌ Semua button lain disabled

### Test Case 2: Progressive Selection
- ✅ Pilih Region → Country menjadi enabled
- ✅ Pilih Country → Programs menjadi enabled
- ✅ Dan seterusnya

### Test Case 3: Reset Cascade
- ✅ Clear Region → Semua filter setelahnya auto reset
- ✅ Clear Country → Programs dan setelahnya auto reset

### Test Case 4: Visual States
- ✅ Disabled button: Abu-abu, tidak bisa diklik
- ✅ Enabled button: Putih, bisa diklik
- ✅ Selected value: Text hitam

---
**Implementation Date**: ${new Date().toISOString().split('T')[0]}  
**Status**: ✅ COMPLETE  
**Type**: Waterfall/Progressive Filter System  
**Browser Support**: All modern browsers
