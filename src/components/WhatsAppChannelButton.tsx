import React from 'react';

const OFFICIAL_WHATSAPP_CHANNEL_URL = 'https://whatsapp.com/channel/0029VbDra6THAdNdhnTWe61k';

export type WhatsAppChannelButtonVariant = 'primary' | 'compact' | 'footer';

interface WhatsAppChannelButtonProps {
  variant?: WhatsAppChannelButtonVariant;
  className?: string;
  testId?: string;
}

export const WhatsAppBrandIcon: React.FC<{ className?: string }> = ({
  className = 'w-4 h-4 shrink-0',
}) => (
  <svg
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className={className}
  >
    <path
      d="M16 2.8C8.72 2.8 2.8 8.72 2.8 16c0 2.34.61 4.62 1.77 6.63L2.6 29.4l6.94-1.82A13.13 13.13 0 0 0 16 29.2c7.28 0 13.2-5.92 13.2-13.2C29.2 8.72 23.28 2.8 16 2.8Z"
      fill="#25D366"
      stroke="#ffffff"
      strokeWidth="1.8"
    />
    <path
      d="M22.35 19.2c-.35-.18-2.06-1.02-2.38-1.13-.32-.12-.55-.18-.78.18-.23.35-.9 1.13-1.1 1.36-.2.24-.41.27-.76.09-.35-.17-1.48-.55-2.82-1.74-1.04-.93-1.74-2.08-1.95-2.43-.2-.35-.02-.54.15-.71.16-.16.35-.41.52-.62.18-.2.24-.35.35-.58.12-.24.06-.44-.03-.62-.09-.18-.78-1.89-1.07-2.59-.28-.68-.57-.59-.78-.6h-.67c-.23 0-.61.09-.93.44-.32.35-1.22 1.19-1.22 2.9 0 1.71 1.25 3.36 1.42 3.59.18.23 2.46 3.76 5.96 5.27.83.36 1.48.57 1.99.73.84.27 1.6.23 2.2.14.67-.1 2.06-.84 2.35-1.66.29-.82.29-1.52.2-1.66-.09-.15-.32-.24-.67-.41Z"
      fill="#ffffff"
    />
  </svg>
);

export const WhatsAppChannelButton: React.FC<WhatsAppChannelButtonProps> = ({
  variant = 'primary',
  className = '',
  testId,
}) => {
  const variantClasses =
    variant === 'compact'
      ? 'min-h-[36px] sm:min-h-[40px] px-2.5 sm:px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:brightness-105 text-white font-black text-[10px] sm:text-xs tracking-wide border border-emerald-300/80 shadow-xs'
      : variant === 'footer'
      ? 'min-h-[36px] px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#25D366] to-[#128C7E] hover:brightness-105 text-white font-black text-[11px] sm:text-xs tracking-wide border border-emerald-300/60 shadow-sm'
      : 'min-h-[40px] px-4 py-2.5 rounded-2xl bg-gradient-to-r from-[#25D366] via-[#1ebe5d] to-[#128C7E] hover:brightness-105 text-white font-black text-[11px] sm:text-xs tracking-wide border border-emerald-300/80 shadow-md hover:shadow-lg';

  return (
    <a
      href={OFFICIAL_WHATSAPP_CHANNEL_URL}
      target="_blank"
      rel="noopener noreferrer"
      data-testid={testId}
      aria-label="Join our official WhatsApp channel"
      className={`inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 transition-all cursor-pointer max-w-full ${variantClasses} ${className}`}
    >
      <WhatsAppBrandIcon className={variant === 'compact' ? 'w-4 h-4 shrink-0' : 'w-4.5 h-4.5 shrink-0'} />
      <span>JOIN OUR OFFICIAL CHANNEL</span>
    </a>
  );
};
