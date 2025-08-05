import React, { useEffect } from 'react';
import { FaTimes } from 'react-icons/fa';

/**
 * Komponen Pop-up dengan background black/80 full layar
 * @param {boolean} isOpen - Status apakah pop-up terbuka
 * @param {function} onClose - Fungsi untuk menutup pop-up
 * @param {string} title - Judul pop-up
 * @param {React.ReactNode} children - Konten pop-up
 * @param {string} size - Ukuran pop-up ('sm', 'md', 'lg', 'xl', 'full')
 * @param {boolean} showCloseButton - Tampilkan tombol close (default: true)
 * @param {boolean} closeOnOverlayClick - Tutup saat klik overlay (default: true)
 * @param {string} className - Custom className untuk container
 */
const FullScreenPopup = ({
    isOpen,
    onClose,
    title,
    children,
    size = 'lg',
    showCloseButton = true,
    closeOnOverlayClick = true,
    className = ''
}) => {
    // Handle escape key
    useEffect(() => {
        const handleEscape = (e) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };

        if (isOpen) {
            document.addEventListener('keydown', handleEscape);
        }

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, onClose]);

    // Prevent body scroll when popup is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }

        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!isOpen) return null;

    // Handle overlay click
    const handleOverlayClick = (e) => {
        if (closeOnOverlayClick && e.target === e.currentTarget) {
            onClose();
        }
    };

    // Size classes
    const sizeClasses = {
        sm: 'max-w-md',
        md: 'max-w-2xl',
        lg: 'max-w-4xl',
        xl: 'max-w-6xl',
        full: 'w-full h-full'
    };

    const containerClasses = size === 'full' 
        ? 'w-full h-full' 
        : `${sizeClasses[size]} w-full max-h-[90vh] mx-4`;

    return (
        <div 
            className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
            onClick={handleOverlayClick}
        >
            <div 
                className={`
                    ${containerClasses}
                    bg-white rounded-lg shadow-2xl flex flex-col
                    transform transition-all duration-300 ease-out
                    ${className}
                `}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                {(title || showCloseButton) && (
                    <div className="flex items-center justify-between p-6 border-b border-gray-200">
                        {title && (
                            <h2 className="text-2xl font-bold text-gray-900">
                                {title}
                            </h2>
                        )}
                        {showCloseButton && (
                            <button
                                onClick={onClose}
                                className="text-gray-400 hover:text-gray-600 transition-colors p-2 rounded-full hover:bg-gray-100"
                                aria-label="Close popup"
                            >
                                <FaTimes className="w-6 h-6" />
                            </button>
                        )}
                    </div>
                )}

                {/* Content */}
                <div className={`
                    flex-1 overflow-y-auto
                    ${size === 'full' ? 'p-0' : 'p-6'}
                `}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default FullScreenPopup;
