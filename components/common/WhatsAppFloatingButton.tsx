'use client';

import React from 'react';
import Image from 'next/image';

interface WhatsAppFloatingButtonProps {
  phoneNumber?: string;
}

export default function WhatsAppFloatingButton({
  phoneNumber = '8985938548'
}: WhatsAppFloatingButtonProps) {
  const cleanNumber = phoneNumber.replace(/\D/g, '');
  const targetNumber = cleanNumber.startsWith('91') ? cleanNumber : `91${cleanNumber}`;
  const whatsappUrl = `https://wa.me/${targetNumber}?text=${encodeURIComponent('Namaste MA Dairy, I want to order farm fresh milk / subscription')}`;

  return (
    <aside aria-label="WhatsApp Support" className="fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-50 pointer-events-auto">
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block transition-transform duration-200 hover:scale-110 active:scale-95 drop-shadow-xl"
        title="Chat on WhatsApp +91 8985938548"
      >
        <div className="w-14 h-14 sm:w-16 sm:h-16 relative">
          <Image
            src="/images/whatsapp-dairy.png"
            alt="WhatsApp Chat"
            fill
            sizes="(max-width: 640px) 56px, 64px"
            className="object-contain"
            priority
          />
        </div>
      </a>
    </aside>
  );
}
