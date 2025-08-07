# CSV Selective Update Feature - COMPLETED

## ✅ IMPLEMENTASI CSV UPDATE SELEKTIF UNTUK EDIT UNIVERSITY

### 🎯 FITUR YANG SUDAH DITAMBAHKAN:

**1. CSVUploader Component Enhancement:**
```jsx
// New parameters for update mode
updateMode = false, // Enable update mode
targetUniversityId = null, // University ID to update
targetUniversityName = null // University name for validation
```

**2. Selective Data Processing:**
```jsx
const processDataForFirestore = (rowData, isUpdateMode = false) => {
    const processedData = { ...rowData };
    
    // In update mode, remove empty fields to avoid overwriting existing data
    if (isUpdateMode) {
        Object.keys(processedData).forEach(key => {
            const value = processedData[key];
            if (value === '' || value === null || value === undefined) {
                delete processedData[key];
            }
        });
    }
    // ... rest of processing
};
```

**3. Update Function:**
```jsx
const updateUniversitySelective = async (universityId, updateData) => {
    try {
        const universityRef = doc(db, 'universities', universityId);
        
        // Only update fields that are not empty
        const fieldsToUpdate = { ...updateData };
        
        // Add updatedAt timestamp
        fieldsToUpdate.updatedAt = serverTimestamp();
        
        await updateDoc(universityRef, fieldsToUpdate);
        return true;
    } catch (error) {
        console.error('Error updating university:', error);
        throw error;
    }
};
```

**4. Enhanced Upload Logic:**
```jsx
if (updateMode && targetUniversityId && collectionName === 'universities') {
    // Update mode for specific university
    console.log('Update mode: Updating university', targetUniversityId);
    
    for (let i = 0; i < csvData.length; i++) {
        try {
            const processedData = processDataForFirestore(csvData[i], true); // Pass true for update mode
            
            // Remove empty fields and system fields
            const updateData = { ...processedData };
            delete updateData.createdAt; // Don't update createdAt
            delete updateData.updatedAt; // Will be set by updateUniversitySelective
            
            // Validate that at least one field has data
            const hasDataToUpdate = Object.keys(updateData).some(key => {
                const value = updateData[key];
                return value !== '' && value !== null && value !== undefined;
            });
            
            if (!hasDataToUpdate) {
                failureCount++;
                failureDetails.push(`Row ${i + 1}: No data to update (all fields are empty)`);
                continue;
            }
            
            await updateUniversitySelective(targetUniversityId, updateData);
            successCount++;
        } catch (error) {
            failureCount++;
            failureDetails.push(`Row ${i + 1}: ${error.message}`);
        }
    }
}
```

### 🎨 UI/UX IMPROVEMENTS:

**1. Update Mode Info Box:**
```jsx
{updateMode && targetUniversityName && (
    <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <div className="flex items-start gap-2">
            <FaExclamationTriangle className="text-yellow-500 mt-1" />
            <div>
                <h3 className="font-medium text-yellow-800">Update Mode</h3>
                <p className="text-sm text-yellow-700">
                    You are updating <strong>{targetUniversityName}</strong>. 
                    Only non-empty fields from the CSV will be updated. 
                    Empty fields will be ignored to preserve existing data.
                </p>
            </div>
        </div>
    </div>
)}
```

**2. Dynamic Title:**
```jsx
title={university?.id ? `Update ${university.name} via CSV` : "Upload Universities CSV"}
```

**3. UniversityModal Integration:**
```jsx
<CSVUploader
    isOpen={isCSVModalOpen}
    onClose={() => setIsCSVModalOpen(false)}
    collectionName="universities"
    title={university?.id ? `Update ${university.name} via CSV` : "Upload Universities CSV"}
    onUploadComplete={handleCSVUploadComplete}
    updateMode={!!university?.id}
    targetUniversityId={university?.id}
    targetUniversityName={university?.name}
/>
```

### 🔄 FUNCTIONALITY:

**1. How It Works:**
- Ketika edit university existing, parameter `updateMode` otomatis `true`
- `targetUniversityId` dan `targetUniversityName` diambil dari data university yang sedang diedit
- CSV hanya akan update field yang tidak kosong
- Field kosong di CSV akan diabaikan (tidak menimpa data existing)

**2. CSV Format Example:**
```csv
name,ranking,tuitionFee,country
MIT,1,50000,
,2,,United States
Harvard,,45000,
```
Hasil:
- Row 1: Update name="MIT", ranking=1, tuitionFee=50000 (country tidak berubah)
- Row 2: Update ranking=2, country="United States" (name & tuitionFee tidak berubah)  
- Row 3: Update name="Harvard", tuitionFee=45000 (ranking & country tidak berubah)

**3. Data Preservation:**
- `createdAt` tidak akan diupdate
- `updatedAt` otomatis diset ke current timestamp
- Field yang ada di database tapi tidak ada di CSV tetap aman
- Field kosong di CSV diabaikan

### 🛡️ SAFETY FEATURES:

**1. Validation:**
- Memastikan minimal 1 field ada data sebelum update
- Skip row jika semua field kosong
- Error handling untuk setiap row

**2. Prevention of Data Loss:**
- Empty fields tidak menimpa existing data
- System fields (createdAt) protected
- Atomic updates per row

**3. User Feedback:**
- Clear UI indication untuk update mode
- Success/failure count per row
- Detailed error messages

### 📊 TESTING SCENARIOS:

**1. Partial Update Test:**
```csv
name,ranking
MIT,1
Harvard,2
```
✅ Hanya update name & ranking, field lain tetap

**2. Empty Fields Test:**
```csv
name,ranking,country
MIT,,
,2,United States
,,
```
✅ Row 1: Update name saja
✅ Row 2: Update ranking & country saja  
❌ Row 3: Skip (semua kosong)

**3. Mixed Data Test:**
```csv
name,ranking,tuitionFee,majors
"MIT",1,50000,"Computer Science,Engineering"
"Harvard",,,"Medicine,Law,Business"
```
✅ Update sesuai data yang ada, abaikan yang kosong

### 💡 KEY BENEFITS:

**1. Safe Updates:**
- Data existing terlindungi dari penimpaan tidak sengaja
- Selective update berdasarkan data yang tersedia

**2. User-Friendly:**
- Clear feedback tentang mode update
- Intuitive behavior (kosong = tidak update)

**3. Flexible:**
- Bisa update sebagian field saja
- Multiple rows dengan field yang berbeda-beda

**4. Efficient:**
- Atomic updates per row
- Skip empty rows otomatis
- Minimal database operations

### 🎯 USER WORKFLOW:

1. **Edit University:** Click edit di ManageUniversities atau buka university details
2. **Upload CSV:** Click "Upload CSV" button di modal header
3. **Update Mode:** System detect otomatis, tampilkan warning
4. **Select File:** Pilih CSV dengan data yang ingin diupdate  
5. **Preview:** Review data sebelum upload
6. **Upload:** System update hanya field yang ada data
7. **Result:** Lihat summary success/failure per row

**STATUS: CSV SELECTIVE UPDATE FEATURE COMPLETE** 🎉

---

*Edit University sekarang mendukung CSV upload dengan update selektif - hanya field yang ada data yang akan diupdate, field kosong diabaikan untuk melindungi data existing.*

## 🔍 JAWABAN PERTANYAAN USER:

**Q: "Jika saya ingin ubah nama university dan rankingnya dengan file csv yang dimana datanya terdapat 2 itu saja, apakah setelah diupload dan diproses, data yang lain (kosong di csv) akan ikutan kosong juga?"**

**A: TIDAK!** 🛡️ 

Dengan implementasi ini:
- ✅ Field `name` dan `ranking` akan diupdate sesuai CSV
- ✅ Field lain (`country`, `majors`, `programs`, dll) **TETAP AMAN** tidak berubah
- ✅ Field kosong di CSV akan **DIABAIKAN TOTAL**
- ✅ Data existing terlindungi dari penimpaan tidak sengaja

**Example:**
```
Database sekarang: name="MIT", ranking=5, country="United States", majors=["CS", "EE"]
CSV upload: name="MIT Updated", ranking=1, country="", majors=""
Hasil: name="MIT Updated", ranking=1, country="United States", majors=["CS", "EE"]
```

Field `country` dan `majors` tetap utuh karena kosong di CSV!
