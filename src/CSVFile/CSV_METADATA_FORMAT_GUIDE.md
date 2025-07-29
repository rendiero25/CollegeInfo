# Format CSV untuk Metadata - Tanpa SubItems

## Format 1: Hanya nama negara (Sederhana)
```csv
name
United States
United Kingdom
Canada
Australia
Germany
France
Switzerland
Netherlands
Japan
South Korea
```

## Format 2: Nama negara dengan subItems kosong
```csv
name,subItems
United States,
United Kingdom,
Canada,
Australia,
Germany,
France,
Switzerland,
Netherlands,
Japan,
South Korea
```

## Format 3: Nama negara dengan beberapa yang memiliki subItems
```csv
name,subItems
United States,"California|New York|Texas|Florida"
United Kingdom,"England|Scotland|Wales|Northern Ireland"
Canada,"Ontario|Quebec|British Columbia|Alberta"
Australia,"New South Wales|Victoria|Queensland|Western Australia"
Germany,
France,
Switzerland,
Netherlands,
Japan,
South Korea,
```

## Catatan Penting:
1. **Kolom name**: Wajib ada dan tidak boleh kosong
2. **Kolom subItems**: Opsional, bisa dikosongkan atau tidak disertakan
3. **SubItems format**: Jika ada, gunakan format `"item1|item2|item3"` dengan tanda kutip jika mengandung koma
4. **Delimiter**: Menggunakan koma (,) sebagai pemisah
5. **Encoding**: Simpan file dengan encoding UTF-8

## Contoh Penggunaan:
- Untuk menambah negara saja tanpa provinsi/states: gunakan Format 1 atau 2
- Untuk menambah negara dengan beberapa yang memiliki provinsi: gunakan Format 3
