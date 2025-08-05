import React, { useState } from 'react';
import FullScreenPopup from './FullScreenPopup';
import { 
    FaInfo, 
    FaExclamationTriangle, 
    FaCheckCircle, 
    FaTimes,
    FaImage,
    FaCog,
    FaUser
} from 'react-icons/fa';

/**
 * Demo component untuk menunjukkan berbagai varian FullScreenPopup
 */
const PopupDemo = () => {
    const [activePopup, setActivePopup] = useState(null);

    const openPopup = (type) => setActivePopup(type);
    const closePopup = () => setActivePopup(null);

    return (
        <div className="p-8 space-y-6">
            <h1 className="text-3xl font-bold text-gray-900 mb-8">
                Full Screen Popup Demo
            </h1>

            {/* Demo Buttons */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                <button
                    onClick={() => openPopup('info')}
                    className="p-4 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors flex items-center gap-2"
                >
                    <FaInfo />
                    Info Popup
                </button>

                <button
                    onClick={() => openPopup('warning')}
                    className="p-4 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors flex items-center gap-2"
                >
                    <FaExclamationTriangle />
                    Warning Popup
                </button>

                <button
                    onClick={() => openPopup('success')}
                    className="p-4 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors flex items-center gap-2"
                >
                    <FaCheckCircle />
                    Success Popup
                </button>

                <button
                    onClick={() => openPopup('fullscreen')}
                    className="p-4 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-colors flex items-center gap-2"
                >
                    <FaImage />
                    Full Screen
                </button>

                <button
                    onClick={() => openPopup('settings')}
                    className="p-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors flex items-center gap-2"
                >
                    <FaCog />
                    Settings
                </button>

                <button
                    onClick={() => openPopup('profile')}
                    className="p-4 bg-indigo-500 text-white rounded-lg hover:bg-indigo-600 transition-colors flex items-center gap-2"
                >
                    <FaUser />
                    Profile
                </button>

                <button
                    onClick={() => openPopup('noclose')}
                    className="p-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
                >
                    <FaTimes />
                    No Close Button
                </button>

                <button
                    onClick={() => openPopup('large')}
                    className="p-4 bg-teal-500 text-white rounded-lg hover:bg-teal-600 transition-colors flex items-center gap-2"
                >
                    <FaImage />
                    Large Content
                </button>
            </div>

            {/* Info Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'info'}
                onClose={closePopup}
                title="Informasi Penting"
                size="md"
            >
                <div className="text-center py-8">
                    <FaInfo className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-4">Selamat Datang!</h3>
                    <p className="text-gray-600 mb-6">
                        Ini adalah contoh popup informasi dengan background black/80 dan full layar.
                        Popup ini responsif dan dapat ditutup dengan tombol close atau menekan tombol Escape.
                    </p>
                    <button
                        onClick={closePopup}
                        className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Mengerti
                    </button>
                </div>
            </FullScreenPopup>

            {/* Warning Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'warning'}
                onClose={closePopup}
                title="⚠️ Peringatan"
                size="sm"
            >
                <div className="text-center py-6">
                    <FaExclamationTriangle className="w-12 h-12 text-yellow-500 mx-auto mb-4" />
                    <p className="text-gray-700 mb-6">
                        Apakah Anda yakin ingin melanjutkan? Tindakan ini tidak dapat dibatalkan.
                    </p>
                    <div className="flex gap-3 justify-center">
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition-colors"
                        >
                            Lanjutkan
                        </button>
                    </div>
                </div>
            </FullScreenPopup>

            {/* Success Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'success'}
                onClose={closePopup}
                title="✅ Berhasil"
                size="md"
            >
                <div className="text-center py-8">
                    <FaCheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold mb-4">Operasi Berhasil!</h3>
                    <p className="text-gray-600 mb-6">
                        Data telah berhasil disimpan ke database. 
                        Perubahan akan terlihat dalam beberapa saat.
                    </p>
                    <button
                        onClick={closePopup}
                        className="px-6 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors"
                    >
                        OK
                    </button>
                </div>
            </FullScreenPopup>

            {/* Full Screen Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'fullscreen'}
                onClose={closePopup}
                title="Full Screen Mode"
                size="full"
            >
                <div className="p-8 bg-gradient-to-br from-purple-500 to-pink-500 text-white h-full">
                    <div className="max-w-4xl mx-auto text-center py-16">
                        <h2 className="text-4xl font-bold mb-6">Full Screen Experience</h2>
                        <p className="text-xl mb-8 opacity-90">
                            Popup ini menggunakan seluruh layar untuk memberikan pengalaman yang immersive.
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
                            <div className="bg-white/20 p-6 rounded-lg backdrop-blur-sm">
                                <h3 className="text-lg font-semibold mb-2">Feature 1</h3>
                                <p className="opacity-80">Deskripsi feature pertama</p>
                            </div>
                            <div className="bg-white/20 p-6 rounded-lg backdrop-blur-sm">
                                <h3 className="text-lg font-semibold mb-2">Feature 2</h3>
                                <p className="opacity-80">Deskripsi feature kedua</p>
                            </div>
                            <div className="bg-white/20 p-6 rounded-lg backdrop-blur-sm">
                                <h3 className="text-lg font-semibold mb-2">Feature 3</h3>
                                <p className="opacity-80">Deskripsi feature ketiga</p>
                            </div>
                        </div>
                    </div>
                </div>
            </FullScreenPopup>

            {/* Settings Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'settings'}
                onClose={closePopup}
                title="Pengaturan"
                size="lg"
            >
                <div className="space-y-6">
                    <div className="border-b pb-4">
                        <h3 className="text-lg font-semibold mb-2">Preferensi Umum</h3>
                        <div className="space-y-3">
                            <label className="flex items-center justify-between">
                                <span>Notifikasi Email</span>
                                <input type="checkbox" className="rounded" defaultChecked />
                            </label>
                            <label className="flex items-center justify-between">
                                <span>Mode Gelap</span>
                                <input type="checkbox" className="rounded" />
                            </label>
                            <label className="flex items-center justify-between">
                                <span>Suara Notifikasi</span>
                                <input type="checkbox" className="rounded" defaultChecked />
                            </label>
                        </div>
                    </div>
                    
                    <div className="border-b pb-4">
                        <h3 className="text-lg font-semibold mb-2">Bahasa & Wilayah</h3>
                        <div className="space-y-3">
                            <label className="block">
                                <span className="block text-sm font-medium mb-1">Bahasa</span>
                                <select className="w-full p-2 border rounded-lg">
                                    <option>Bahasa Indonesia</option>
                                    <option>English</option>
                                    <option>中文</option>
                                </select>
                            </label>
                            <label className="block">
                                <span className="block text-sm font-medium mb-1">Zona Waktu</span>
                                <select className="w-full p-2 border rounded-lg">
                                    <option>WIB (GMT+7)</option>
                                    <option>WITA (GMT+8)</option>
                                    <option>WIT (GMT+9)</option>
                                </select>
                            </label>
                        </div>
                    </div>

                    <div className="flex gap-3 justify-end pt-4">
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            Simpan
                        </button>
                    </div>
                </div>
            </FullScreenPopup>

            {/* Profile Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'profile'}
                onClose={closePopup}
                title="Profil Pengguna"
                size="md"
            >
                <div className="space-y-6">
                    <div className="text-center">
                        <div className="w-24 h-24 bg-gray-300 rounded-full mx-auto mb-4 flex items-center justify-center">
                            <FaUser className="w-12 h-12 text-gray-600" />
                        </div>
                        <h3 className="text-xl font-semibold">John Doe</h3>
                        <p className="text-gray-600">john.doe@example.com</p>
                    </div>

                    <div className="space-y-4">
                        <label className="block">
                            <span className="block text-sm font-medium mb-1">Nama Lengkap</span>
                            <input 
                                type="text" 
                                defaultValue="John Doe"
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </label>
                        <label className="block">
                            <span className="block text-sm font-medium mb-1">Email</span>
                            <input 
                                type="email" 
                                defaultValue="john.doe@example.com"
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </label>
                        <label className="block">
                            <span className="block text-sm font-medium mb-1">Bio</span>
                            <textarea 
                                rows="3"
                                defaultValue="Software developer with passion for creating amazing user experiences."
                                className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </label>
                    </div>

                    <div className="flex gap-3 justify-end pt-4">
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                        >
                            Batal
                        </button>
                        <button
                            onClick={closePopup}
                            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            Update Profil
                        </button>
                    </div>
                </div>
            </FullScreenPopup>

            {/* No Close Button Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'noclose'}
                onClose={closePopup}
                title="Popup Tanpa Tombol Close"
                size="sm"
                showCloseButton={false}
                closeOnOverlayClick={false}
            >
                <div className="text-center py-6">
                    <FaExclamationTriangle className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold mb-4">Perhatian!</h3>
                    <p className="text-gray-700 mb-6">
                        Popup ini tidak memiliki tombol close dan tidak dapat ditutup dengan klik overlay.
                        Hanya bisa ditutup dengan tombol di bawah ini.
                    </p>
                    <button
                        onClick={closePopup}
                        className="px-6 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                    >
                        Tutup Popup
                    </button>
                </div>
            </FullScreenPopup>

            {/* Large Content Popup */}
            <FullScreenPopup
                isOpen={activePopup === 'large'}
                onClose={closePopup}
                title="Konten Panjang"
                size="xl"
            >
                <div className="space-y-6">
                    <p className="text-lg text-gray-700">
                        Ini adalah contoh popup dengan konten yang panjang untuk menunjukkan scroll behavior.
                    </p>
                    
                    {Array.from({ length: 20 }, (_, i) => (
                        <div key={i} className="p-4 bg-gray-50 rounded-lg">
                            <h4 className="font-semibold mb-2">Section {i + 1}</h4>
                            <p className="text-gray-600">
                                Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
                                Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. 
                                Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris 
                                nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in 
                                reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur.
                            </p>
                        </div>
                    ))}
                    
                    <div className="text-center pt-6">
                        <button
                            onClick={closePopup}
                            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                        >
                            Selesai Membaca
                        </button>
                    </div>
                </div>
            </FullScreenPopup>
        </div>
    );
};

export default PopupDemo;
