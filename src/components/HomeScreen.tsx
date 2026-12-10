import React, { useState } from 'react';
import { CloudCheck, Loader2, ShieldCheck, Swords } from 'lucide-react';
import type { MapLoadSource } from '../firebase/mapService';
import {
  getFallbackWorldMap,
  MAP_BIOME_LABELS,
  MAP_SCENE_IMAGES,
  type PlayerSaveData,
  type WorldMapData,
} from '../game/mapData';
import { getXpRequiredForLevel } from '../game/progression';

interface HomeScreenProps {
  mapData: WorldMapData | null;
  mapSource: MapLoadSource | null;
  preloadPct: number;
  preloadLabel: string;
  preloadLoadedMb?: number;
  preloadTotalMb?: number;
  isReady: boolean;
  mapPreparing?: boolean;
  playerSave: PlayerSaveData | null;
  onStartGame: () => void;
}

const HERO_BG_URL = '/src/assets/images/aetherknight_hero_bg_1796748597484.jpg';
const LOGO_URL = '/src/assets/images/aetherknight_logo_1796748595418.jpg';

export const HomeScreen: React.FC<HomeScreenProps> = ({
  mapData,
  mapSource,
  preloadPct,
  preloadLabel,
  preloadLoadedMb = 0,
  preloadTotalMb = 0,
  isReady,
  mapPreparing = false,
  playerSave,
  onStartGame,
}) => {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [logoImgFailed, setLogoImgFailed] = useState(false);

  const clampedPct = Math.max(0, Math.min(100, Math.round(preloadPct)));
  const activeMap = mapData ?? getFallbackWorldMap(playerSave?.lastMapId ?? 'village_stamina_v1');
  const sceneBackdropUrl =
    MAP_SCENE_IMAGES[activeMap.mapId] || MAP_SCENE_IMAGES[activeMap.biome] || HERO_BG_URL;

  const sourceLabel =
    mapSource === 'firebase'
      ? 'ซิงค์เรียลไทม์จาก Firebase'
      : mapSource === 'cache'
        ? 'แคชแผนที่พร้อมใช้งาน'
        : 'แผนที่มาตรฐานในเครื่อง';

  const savedLastMapName = playerSave
    ? getFallbackWorldMap(playerSave.lastMapId).name
    : activeMap.name;

  const expToNext = getXpRequiredForLevel(playerSave ? playerSave.level : 1);
  const expPct = playerSave
    ? Math.min(100, Math.round((playerSave.exp / Math.max(1, expToNext)) * 100))
    : 0;

  return (
    <section
      aria-label="หน้าโหลดเข้าสู่เกม Aetherknight"
      className="fixed inset-0 z-40 flex h-[100dvh] w-screen flex-col justify-between overflow-y-auto overflow-x-hidden bg-[#07090e] text-amber-50"
    >
      {/* Full-Bleed Scene Backdrop of Active Map */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden bg-[radial-gradient(ellipse_at_top,_#1e3a5f_0%,_#07090e_72%)]">
        {!heroImgFailed && (
          <img
            src={sceneBackdropUrl}
            alt={`ฉากแผนที่ ${activeMap.name}`}
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="h-full w-full object-cover object-center opacity-55"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#05070b] via-[#080a10]/60 to-[#05070b]/85" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(245,158,11,0.1)_0%,transparent_60%)]" />
      </div>

      {/* Top Bar */}
      <header className="relative z-10 flex w-full items-center justify-between gap-4 px-4 pt-3 sm:px-8 sm:pt-4">
        <div className="flex min-w-0 items-center gap-2 text-xs text-amber-100/85 sm:text-sm">
          <span
            aria-hidden="true"
            className={`h-2 w-2 shrink-0 rounded-full ${
              mapSource === 'firebase'
                ? 'bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.9)]'
                : 'bg-amber-400'
            }`}
          />
          <CloudCheck className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
          <span className="truncate font-medium">
            {activeMap.name} · {sourceLabel}
          </span>
        </div>
      </header>

      {/* Center Stage: Crest, Knight Status & Instant Play CTA */}
      <div className="relative z-10 mx-auto my-auto flex w-full max-w-md flex-col items-center px-4 py-2 text-center">
        <div className="flex shrink-0 flex-col items-center">
          {/* Game Crest Logo */}
          <div className="relative mb-2 sm:mb-3">
            <div className="pointer-events-none absolute -inset-2 rounded-3xl bg-gradient-to-b from-amber-400/25 via-sky-400/15 to-transparent blur-md" />
            <div className="relative h-20 w-20 overflow-hidden rounded-2xl border-2 border-amber-300/75 bg-gradient-to-b from-stone-900 to-stone-950 shadow-[0_14px_38px_rgba(0,0,0,0.85)] sm:h-24 sm:w-24">
              {!logoImgFailed ? (
                <img
                  src={LOGO_URL}
                  alt="Aetherknight Game Crest Logo"
                  referrerPolicy="no-referrer"
                  onError={() => setLogoImgFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-b from-amber-900/60 to-stone-950">
                  <Swords className="h-10 w-10 text-amber-300" aria-hidden="true" />
                </div>
              )}
            </div>
          </div>

          <p className="font-display text-[11px] font-bold uppercase tracking-[0.28em] text-sky-300/95">
            REALM OF KNIGHTS &amp; GODS
          </p>
          <h1 className="font-display mt-0.5 bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-[clamp(24px,4vw,42px)] font-black tracking-wider text-transparent drop-shadow-[0_6px_18px_rgba(0,0,0,0.9)]">
            AETHERKNIGHT
          </h1>
        </div>

        <div className="mt-3 flex w-full max-w-md flex-col items-center">
          <div className="knight-panel w-full rounded-2xl p-4 text-left sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-950/60">
                  <ShieldCheck className="h-5 w-5 text-emerald-300" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold text-amber-100 sm:text-base">
                    {playerSave?.displayName || 'อัศวินแห่งเอเธอร์'}
                  </p>
                  <p className="truncate text-[11px] text-amber-200/75">
                    ดินแดน: {savedLastMapName}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <span className="font-display text-lg font-black text-amber-300 tabular-nums">
                  Lv.{playerSave?.level ?? 1}
                </span>
              </div>
            </div>

            {/* EXP Bar */}
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between text-[11px] text-amber-100/75 tabular-nums">
                <span>ค่าประสบการณ์ (EXP)</span>
                <span>
                  {playerSave?.exp ?? 0} / {expToNext} ({expPct}%)
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-blue-500 transition-[width] duration-300"
                  style={{ width: `${expPct}%` }}
                />
              </div>
            </div>

            {/* Player Statistics Grid */}
            <div className="mt-3.5 grid grid-cols-4 gap-2 border-t border-amber-300/15 pt-3 text-center">
              <div>
                <div className="text-[10.5px] text-amber-200/65">มอนสเตอร์</div>
                <div className="font-display mt-0.5 text-sm font-bold text-amber-100 tabular-nums sm:text-base">
                  {playerSave?.monstersSlain ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-amber-200/65">บอส</div>
                <div className="font-display mt-0.5 text-sm font-bold text-rose-300 tabular-nums sm:text-base">
                  {playerSave?.bossesSlain ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-amber-200/65">ดาเมจสูงสุด</div>
                <div className="font-display mt-0.5 text-sm font-bold text-sky-300 tabular-nums sm:text-base">
                  {playerSave?.highestDamage ?? 0}
                </div>
              </div>
              <div>
                <div className="text-[10.5px] text-amber-200/65">เหรียญทอง</div>
                <div className="font-display mt-0.5 text-sm font-bold text-amber-300 tabular-nums sm:text-base">
                  {(playerSave?.gold ?? 0).toLocaleString()}
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartGame}
            disabled={!isReady}
            className="knight-btn mt-4 inline-flex min-w-[230px] items-center justify-center gap-3 rounded-2xl border-2 border-amber-200/85 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 px-8 py-3 text-base font-extrabold tracking-wide text-stone-950 shadow-[0_10px_28px_rgba(245,158,11,0.42)] hover:brightness-105 disabled:cursor-wait disabled:opacity-65 whitespace-nowrap sm:min-w-[260px] sm:px-10 sm:py-3.5 sm:text-lg"
          >
            {!isReady ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin text-stone-900" aria-hidden="true" />
                <span className="tabular-nums">
                  {mapPreparing
                    ? 'กำลังเตรียมแผนที่...'
                    : preloadTotalMb > 0
                      ? `กำลังโหลด ${preloadLoadedMb.toFixed(1)} / ${preloadTotalMb.toFixed(1)} MB`
                      : 'กำลังโหลดเข้าสู่เกม...'}
                </span>
              </>
            ) : (
              <>
                <Swords className="h-5 w-5 text-stone-950" aria-hidden="true" />
                <span>เข้าสู่เกม</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Bottom Steady Map Loading Line */}
      <footer className="relative z-10 w-full px-4 pt-2 pb-3 sm:px-8 sm:pb-4">
        <div className="mx-auto max-w-5xl">
          <div className="mb-1.5 flex items-center justify-between gap-3 text-[11px] text-amber-100/85 sm:text-xs">
            <span className="truncate font-medium">
              {activeMap.name} · {MAP_BIOME_LABELS[activeMap.biome]} — {preloadLabel}
            </span>
            <span className="font-display shrink-0 font-bold text-amber-300 tabular-nums">
              {preloadTotalMb > 0
                ? `${preloadLoadedMb.toFixed(1)} / ${preloadTotalMb.toFixed(1)} MB · ${clampedPct}%`
                : `${clampedPct}%`}
            </span>
          </div>
          <div
            role="progressbar"
            aria-valuenow={clampedPct}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="ความคืบหน้าการดึงไฟล์แผนที่และทรัพยากร"
            className="h-1.5 w-full overflow-hidden rounded-full bg-white/15"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 via-amber-300 to-amber-500 transition-[width] duration-300 ease-out"
              style={{ width: `${clampedPct}%` }}
            />
          </div>
        </div>
      </footer>
    </section>
  );
};
