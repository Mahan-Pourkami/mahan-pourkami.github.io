import React, { useEffect, useState } from 'react';
import { LockOpen } from 'lucide-react';
import { ProfileData } from '../types/desktop';

interface LockScreenProps {
  profile: ProfileData;
  wallpaperSrc: string | null;
  onUnlock: () => void;
}

export const LockScreen: React.FC<LockScreenProps> = ({
  profile,
  wallpaperSrc,
  onUnlock,
}) => {
  const [now, setNow] = useState(() => new Date());
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000 * 15);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        onUnlock();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onUnlock]);

  const timeStr = now.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
  const dateStr = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Desktop lock screen"
      onClick={onUnlock}
      className="no-print fixed inset-0 z-[120] flex flex-col items-center justify-between overflow-hidden bg-[#1e0a16] text-white"
    >
      {/* Background Wallpaper */}
      {wallpaperSrc && (
        <img
          src={wallpaperSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover blur-[2px] brightness-[0.65]"
        />
      )}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/35 via-black/20 to-black/60" />

      {/* Top Clock */}
      <div className="relative z-10 mt-16 text-center sm:mt-24">
        <div className="font-mono text-6xl font-semibold tracking-tight tabular-nums sm:text-7xl">
          {timeStr}
        </div>
        <div className="mt-2 text-[15px] font-medium text-white/80">{dateStr}</div>
      </div>

      {/* Bottom Profile Unlock Card */}
      <div className="relative z-10 mb-14 flex flex-col items-center gap-4 text-center">
        <div className="h-16 w-16 overflow-hidden rounded-2xl border border-white/25 bg-white/10 backdrop-blur-md">
          {!imgError && profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={profile.name}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-lg font-semibold">
              MP
            </div>
          )}
        </div>

        <div>
          <div className="text-[17px] font-semibold tracking-tight">{profile.name}</div>
          <div className="mt-0.5 text-[12.5px] text-white/75">@{profile.handle}</div>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onUnlock();
          }}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-white/25 bg-white/15 px-5 py-2 text-[13px] font-medium text-white backdrop-blur-md transition-colors hover:bg-white/25"
        >
          <LockOpen className="h-3.5 w-3.5" />
          Unlock Desktop
        </button>

        <span className="text-[11px] text-white/55">Click anywhere or press Enter</span>
      </div>
    </div>
  );
};
