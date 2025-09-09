// Debug script untuk memverifikasi data region dari universities collection
// Jalankan di browser console untuk melihat data region

const debugRegionData = async () => {
    try {
        console.log('🔍 Checking region data from universities collection...');
        
        // Import Firebase
        const { collection, getDocs, query, orderBy } = await import('firebase/firestore');
        const { db } = await import('./src/firebase/config.js');
        
        // Query universities collection
        const q = query(collection(db, 'universities'), orderBy('ranking'));
        const querySnapshot = await getDocs(q);
        
        const regionsSet = new Set();
        const universitiesWithRegions = [];
        const universitiesWithoutRegions = [];
        
        querySnapshot.docs.forEach(doc => {
            const data = doc.data();
            const universityInfo = {
                id: doc.id,
                name: data.name,
                region: data.region,
                country: data.country
            };
            
            if (data.region && typeof data.region === 'string' && data.region.trim()) {
                regionsSet.add(data.region.trim());
                universitiesWithRegions.push(universityInfo);
            } else {
                universitiesWithoutRegions.push(universityInfo);
            }
        });
        
        const regions = Array.from(regionsSet).sort();
        
        console.log('📊 Region Data Summary:');
        console.log('Total universities:', querySnapshot.docs.length);
        console.log('Universities with region:', universitiesWithRegions.length);
        console.log('Universities without region:', universitiesWithoutRegions.length);
        console.log('Unique regions found:', regions.length);
        console.log('Regions list:', regions);
        
        console.log('\n📋 Detailed Data:');
        console.log('Universities with regions (sample):');
        console.table(universitiesWithRegions.slice(0, 10));
        
        if (universitiesWithoutRegions.length > 0) {
            console.log('\n⚠️ Universities without region data:');
            console.table(universitiesWithoutRegions.slice(0, 10));
        }
        
        return {
            totalUniversities: querySnapshot.docs.length,
            universitiesWithRegions: universitiesWithRegions.length,
            universitiesWithoutRegions: universitiesWithoutRegions.length,
            regions: regions,
            sampleData: universitiesWithRegions.slice(0, 5)
        };
        
    } catch (error) {
        console.error('❌ Error debugging region data:', error);
        return null;
    }
};

// Export function untuk digunakan
window.debugRegionData = debugRegionData;

console.log('🎯 Debug function loaded! Run: debugRegionData()');
