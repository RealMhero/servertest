import React, { useCallback, useEffect, useRef, useState } from 'react';
import { GameHUD, type PortalTransitionState } from './components/GameHUD';
import { HomeScreen } from './components/HomeScreen';
import {
  getLocalPlayerSaveById,
  getOrCreateGuestProfile,
  loadWorldMapForPortal,
  type MapLoadSource,
  preloadAllWorldMaps,
  preloadUiAndMediaAssets,
  saveLocalPlayerProgress,
  subscribeToWorldMap,
} from './firebase/mapService';
import {
  ALL_PRELOAD_MODEL_URLS,
  bytesToMb,
  ModelByteProgressTracker,
  TOTAL_KNOWN_MODEL_BYTES,
} from './game/assetDownloader';
import { preloadCharacterGlbModels } from './game/character/glbModels';
import { preloadAllMonsterGlbModels } from './game/monsterGlbModels';
import { preloadTreeGlbModel } from './game/world/treeModel';
import type { WeaponMode } from './game/character';
import { type BagItemId, DEFAULT_INVENTORY } from './game/inventory';
import {
  type AtmosphereMode,
  type CameraPreset,
  FantasyGameEngine,
  type HudSnapshot,
} from './game/GameEngine';
import {
  ACTIVE_MAP_ID,
  getFallbackWorldMap,
  type PlayerSaveData,
  type PortalDef,
  VILLAGE_MAP_ID,
  type WorldMapData,
} from './game/mapData';
import {
  type GameSettings,
  loadGameSettings,
  type PlayerPreferences,
  sanitizePlayerPreferences,
  saveGameSettings,
  savePlayerPreferences,
} from './game/settings';
import { RotateCw, Smartphone } from 'lucide-react';
import type { ChatChannel, ChatMessage } from './shared/multiplayer';
import {
  type ArmorSetTier,
  DEFAULT_EQUIPPED_GEAR,
  type GearPieceSlot,
  type GearSlotTier,
} from './game/progression';
import type { SkillSlot } from './game/skills';

const INITIAL_HUD: HudSnapshot = {
  locomotion: 'idle',
  speedMps: 0,
  manaHits: 0,
  monstersSlain: 0,
  bossesSlain: 0,
  highestDamage: 0,
  playerHp: 100,
  playerMaxHp: 100,
  playerLevel: 1,
  playerExp: 0,
  playerExpToNext: 95,
  playerAtk: 10,
  playerDef: 4,
  levelUpFlash: false,
  zoomMultiplier: 1.0,
  boss: {
    alive: false,
    name: 'ไม่มีบอสในเขตปลอดภัย',
    level: 0,
    hp: 0,
    maxHp: 1,
    nextSpawnSec: 0,
    distanceM: 0,
  },
  lockedTarget: {
    active: false,
    name: '',
    level: 0,
    hp: 0,
    maxHp: 1,
    distanceM: 0,
    isBoss: false,
    kind: 'lv3_deer',
  },
  hasLockedTarget: false,
  autoAttackActive: false,
  damagePopups: [],
  hurtFlash: 0,
  comboStep: 0,
  weaponMode: 'sword',
  armorEquipped: true,
  equippedSet: 'starter',
  equippedGear: { ...DEFAULT_EQUIPPED_GEAR },
  recentLootPopup: null,
  isAirborne: false,
  isSliding: false,
  isPlunging: false,
  isTransformed: false,
  isTransforming: false,
  isDead: false,
  canRespawn: false,
  coords: { x: 0, z: 12 },
  skillKit: 'normal_sword',
  skillCooldowns: [0, 0, 0, 0],
  skillMaxCooldowns: [2.5, 4.5, 6.0, 10.0],
  activeSkillActive: false,
  currentMapId: ACTIVE_MAP_ID,
  currentMapName: getFallbackWorldMap(ACTIVE_MAP_ID).name,
  nearbyPortal: null,
  inventory: { ...DEFAULT_INVENTORY },
  onlineCount: 1,
  wsConnected: false,
  perf: {
    fps: 60,
    frameMs: 16.7,
    renderPassMs: 2.0,
    gpuMs: null,
    drawCalls: 0,
    triangles: 0,
    geometries: 0,
    textures: 0,
    programs: 0,
    shadowMapRes: 1024,
    shadowsEnabled: true,
    lightsCount: 3,
    dpr: 1,
    grass: {
      enabled: true,
      totalTufts: 0,
      visibleTufts: 0,
      nearTufts: 0,
      farTufts: 0,
      culledTufts: 0,
      visibleChunks: 0,
      totalChunks: 0,
      grassDrawCalls: 0,
      grassTriangles: 0,
      cullDistanceM: 48,
      lodDistanceM: 22,
    },
  },
};

const IDLE_PORTAL_TRANSITION: PortalTransitionState = {
  active: false,
  targetMapId: ACTIVE_MAP_ID,
  targetMapName: getFallbackWorldMap(ACTIVE_MAP_ID).name,
  targetBiome: getFallbackWorldMap(ACTIVE_MAP_ID).biome,
  progressPct: 0,
  statusLabel: '',
};

const yieldToBrowserFrame = () =>
  new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });

export function App() {
  const canvasHostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<FantasyGameEngine | null>(null);
  const guestProfileRef = useRef<{ uid: string; displayName: string } | null>(null);
  if (!guestProfileRef.current) {
    guestProfileRef.current = getOrCreateGuestProfile();
  }
  const mapWarpBusyRef = useRef(false);
  const appliedSaveUidRef = useRef<string | null>(null);
  const lastSavedDigestRef = useRef('');
  const lastSaveWriteMsRef = useRef(0);
  const autoFsAttemptedRef = useRef(false);
  const lastSavedCountersRef = useRef<{
    level: number;
    bossesSlain: number;
    monstersSlain: number;
    mapId: string;
    posX: number;
    posZ: number;
  }>({
    level: 1,
    bossesSlain: 0,
    monstersSlain: 0,
    mapId: ACTIVE_MAP_ID,
    posX: 0,
    posZ: 14,
  });

  const [hud, setHud] = useState<HudSnapshot>(INITIAL_HUD);
  const [screen, setScreen] = useState<'home' | 'playing'>('home');
  const [mapData, setMapData] = useState<WorldMapData | null>(null);
  const [mapSource, setMapSource] = useState<MapLoadSource | null>(null);
  const [preloadPct, setPreloadPct] = useState(2);
  const [preloadLabel, setPreloadLabel] = useState('กำลังเตรียมโหลดข้อมูลแผนที่และโมเดลมอนสเตอร์ทั้งหมด...');
  const [preloadLoadedMb, setPreloadLoadedMb] = useState(0);
  const [preloadTotalMb, setPreloadTotalMb] = useState(() => bytesToMb(TOTAL_KNOWN_MODEL_BYTES));
  const [engineReady, setEngineReady] = useState(false);

  const [playerSave, setPlayerSave] = useState<PlayerSaveData>(() =>
    getLocalPlayerSaveById(
      guestProfileRef.current!.uid,
      guestProfileRef.current!.displayName,
    ),
  );
  const [portalTransition, setPortalTransition] = useState<PortalTransitionState>(
    IDLE_PORTAL_TRANSITION,
  );

  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('standard');
  const [atmosphere, setAtmosphere] = useState<AtmosphereMode>('day');
  const armorEquippedRef = useRef(true);
  const [muted, setMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [entryPromptOpen, setEntryPromptOpen] = useState(false);
  const [settings, setSettings] = useState<GameSettings>(() => loadGameSettings());
  const prefsRef = useRef<PlayerPreferences>({
    cameraPreset: 'standard',
    atmosphere: 'day',
    muted: false,
    quality: settings.quality,
    targetFps: settings.targetFps,
    hdrEnabled: settings.hdrEnabled,
    freezeScenery: settings.freezeScenery,
    showProfiler: settings.showProfiler,
  });
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [portraitBlocked, setPortraitBlocked] = useState(false);
  const [mapPreparing, setMapPreparing] = useState(false);

  useEffect(() => {
    armorEquippedRef.current = hud.armorEquipped;
  }, [hud.armorEquipped]);

  // Persist UI/camera/audio/graphics preferences locally and keep prefsRef fresh
  useEffect(() => {
    const nextPrefs: PlayerPreferences = {
      cameraPreset,
      atmosphere,
      muted,
      quality: settings.quality,
      targetFps: settings.targetFps,
      hdrEnabled: settings.hdrEnabled,
      freezeScenery: settings.freezeScenery,
      showProfiler: settings.showProfiler,
    };
    prefsRef.current = nextPrefs;
    const guest = guestProfileRef.current;
    if (guest) {
      savePlayerPreferences(guest.uid, nextPrefs);
    }
  }, [cameraPreset, atmosphere, muted, settings]);

  const flushPlayerProgress = useCallback(async (force = false): Promise<boolean> => {
    const guest = guestProfileRef.current;
    const engine = engineRef.current;
    if (!guest || !engine) return false;

    const snap = engine.getPlayerSaveSnapshot(
      guest.uid,
      guest.displayName,
      prefsRef.current,
    );

    const gearDigest = JSON.stringify(snap.equippedGear ?? {});
    const piecesDigest = JSON.stringify(snap.pieceCounts ?? {});
    const prefsDigest = JSON.stringify(snap.preferences ?? {});
    const digest = `${snap.displayName}|${snap.level}|${snap.exp}|${snap.monstersSlain}|${snap.bossesSlain}|${snap.manaHits}|${snap.highestDamage}|${snap.gold}|${snap.hpPotions}|${snap.expPotions}|${snap.divineElixirs}|${snap.manaShards}|${snap.ancientKeys}|${snap.magicScrolls}|${snap.beastTrophies}|${snap.bossCores}|${snap.starterSets}|${snap.kings1Sets}|${snap.kings2Sets}|${snap.equippedSet}|${snap.armorEquipped}|${snap.weaponMode}|${snap.isTransformed ? 1 : 0}|${prefsDigest}|${gearDigest}|${piecesDigest}|${snap.lastMapId}|${snap.lastPosX}|${snap.lastPosZ}|${snap.lastYaw}|${snap.playerHp}`;
    if (!force && digest === lastSavedDigestRef.current) return true;

    const now = Date.now();
    const prev = lastSavedCountersRef.current;
    const movedDist = Math.hypot(snap.lastPosX - prev.posX, snap.lastPosZ - prev.posZ);
    const majorMilestone =
      force ||
      snap.level > prev.level ||
      snap.bossesSlain > prev.bossesSlain ||
      snap.lastMapId !== prev.mapId ||
      snap.playerHp <= 0;

    if (!majorMilestone && now - lastSaveWriteMsRef.current < (movedDist >= 4 ? 2500 : 5000)) {
      return false;
    }

    lastSaveWriteMsRef.current = now;
    const saved = saveLocalPlayerProgress(snap);
    setPlayerSave(saved);
    lastSavedDigestRef.current = digest;
    lastSavedCountersRef.current = {
      level: snap.level,
      bossesSlain: snap.bossesSlain,
      monstersSlain: snap.monstersSlain,
      mapId: snap.lastMapId,
      posX: snap.lastPosX,
      posZ: snap.lastPosZ,
    };
    return true;
  }, []);

  // Preload ALL Maps, ALL Monster Models, Hero/Armor/Tree Models & UI Media Upfront with Real MB Progress
  useEffect(() => {
    let cancelled = false;

    const boot = async () => {
      try {
        const startMapId =
          playerSave.playerHp <= 0
            ? VILLAGE_MAP_ID
            : playerSave.lastMapId || VILLAGE_MAP_ID;

        const tracker = new ModelByteProgressTracker(ALL_PRELOAD_MODEL_URLS);
        let highestPct = 2;
        let activeStageLabel = 'กำลังโหลดโมเดลแมพและมอนสเตอร์ทั้งหมด...';
        let lastUiFlushAt = 0;

        const flushProgress = (force = false) => {
          if (cancelled) return;
          const now = performance.now();
          if (!force && now - lastUiFlushAt < 50) return;
          lastUiFlushAt = now;
          const snap = tracker.getSnapshot();
          highestPct = Math.max(highestPct, Math.min(84, Math.round(3 + snap.fraction * 81)));
          setPreloadLoadedMb(snap.loadedMb);
          setPreloadTotalMb(snap.totalMb);
          setPreloadPct(highestPct);
          setPreloadLabel(activeStageLabel);
        };

        const onModelBytes = (url: string, loaded: number, total: number) => {
          tracker.update(url, loaded, total);
          flushProgress(false);
        };

        flushProgress(true);

        const [preloaded] = await Promise.all([
          preloadAllWorldMaps(startMapId, (done, total, mapName) => {
            if (!cancelled) {
              activeStageLabel = `โหลดข้อมูลแมพ "${mapName}" (${done}/${total}) และโมเดลมอนสเตอร์ 3D...`;
              flushProgress(false);
            }
          }),
          preloadUiAndMediaAssets(),
          preloadCharacterGlbModels(undefined, onModelBytes),
          preloadTreeGlbModel((loaded, total) => onModelBytes('/models/tonmai1-v1.glb', loaded, total)),
          preloadAllMonsterGlbModels(
            onModelBytes,
            (done, total) => {
              if (!cancelled) {
                activeStageLabel = `กำลังโหลดโมเดลมอนสเตอร์และบอสทั้งหมด (${done}/${total})...`;
                flushProgress(true);
              }
            },
            yieldToBrowserFrame,
          ),
        ]);

        if (cancelled) return;
        setMapData(preloaded.mapData);
        setMapSource(preloaded.source);
        const fullSnap = tracker.getSnapshot();
        setPreloadLoadedMb(fullSnap.totalMb);
        setPreloadTotalMb(fullSnap.totalMb);
        highestPct = Math.max(highestPct, 85);
        setPreloadPct(highestPct);
        setPreloadLabel(`กำลังประกอบโลก 3D "${preloaded.mapData.name}"...`);

        const host = canvasHostRef.current;
        if (!host) return;

        const engine = await FantasyGameEngine.createAsync(host, setHud, {
          mapData: preloaded.mapData,
          initialPaused: true,
          yieldFrame: yieldToBrowserFrame,
          onProgress: (rawEnginePct, label) => {
            if (!cancelled) {
              const t = Math.min(1, Math.max(0, (rawEnginePct - 46) / 48));
              highestPct = Math.max(highestPct, Math.min(99, Math.round(85 + t * 14)));
              setPreloadPct(highestPct);
              setPreloadLabel(label);
            }
          },
          isCancelled: () => cancelled,
        });

        if (cancelled) {
          engine.dispose();
          return;
        }

        engine.applySettings(settings);
        engine.setOnChatUpdate(setChatMessages);
        engineRef.current = engine;
        setPreloadPct(100);
        setPreloadLabel(`พร้อมเข้าสู่โลก ${preloaded.mapData.name}`);
        setEngineReady(true);
      } catch (err) {
        console.error('Engine bootstrap error:', err);
      }
    };

    void boot();

    return () => {
      cancelled = true;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  // Sync engine settings when user updates preferences
  useEffect(() => {
    saveGameSettings(settings);
    engineRef.current?.applySettings(settings);
  }, [settings]);

  // Real-Time Subscription to Active World Map
  const activeMapId = mapData?.mapId ?? ACTIVE_MAP_ID;
  useEffect(() => {
    const unsubMap = subscribeToWorldMap(activeMapId, (remoteMap, source) => {
      setMapData(remoteMap);
      setMapSource(source);
    });
    return () => {
      unsubMap();
    };
  }, [activeMapId]);

  // Hydrate saved knight state into engine and enter game immediately without Login
  useEffect(() => {
    const engine = engineRef.current;
    const guest = guestProfileRef.current;
    if (!engineReady || !engine || !guest) return;
    if (appliedSaveUidRef.current === guest.uid || mapWarpBusyRef.current) return;

    appliedSaveUidRef.current = guest.uid;

    // If the player closed while dead (HP <= 0), return them safely to the Village spawn with full HP
    const diedBeforeClose = playerSave.playerHp <= 0;
    const targetMapId = diedBeforeClose ? VILLAGE_MAP_ID : (playerSave.lastMapId || VILLAGE_MAP_ID);
    const currentEngineMap = engine.getCurrentMapId();

    lastSavedCountersRef.current = {
      level: playerSave.level,
      bossesSlain: playerSave.bossesSlain,
      monstersSlain: playerSave.monstersSlain,
      mapId: targetMapId,
      posX: playerSave.lastPosX,
      posZ: playerSave.lastPosZ,
    };

    const prefs = sanitizePlayerPreferences(playerSave.preferences, guest.uid);
    prefsRef.current = prefs;
    const restoredSettings: GameSettings = {
      quality: prefs.quality,
      targetFps: prefs.targetFps,
      hdrEnabled: prefs.hdrEnabled,
      freezeScenery: prefs.freezeScenery,
      showProfiler: prefs.showProfiler,
    };
    setSettings(restoredSettings);
    engine.applySettings(restoredSettings);

    setCameraPreset(prefs.cameraPreset);
    engine.setCameraPreset(prefs.cameraPreset);

    setAtmosphere(prefs.atmosphere);
    engine.setAtmosphere(prefs.atmosphere);

    setMuted(prefs.muted);
    engine.sound.muted = prefs.muted;

    if (targetMapId !== currentEngineMap) {
      mapWarpBusyRef.current = true;
      setMapPreparing(true);
      void (async () => {
        try {
          const loaded = await loadWorldMapForPortal(targetMapId, (pct, label) => {
            setPreloadPct(pct);
            setPreloadLabel(label);
          });
          setMapData(loaded.mapData);
          setMapSource(loaded.source);
          const spawnTarget = diedBeforeClose
            ? loaded.mapData.playerSpawn
            : { x: playerSave.lastPosX, z: playerSave.lastPosZ, yaw: playerSave.lastYaw };
          await engine.transitionToMap(loaded.mapData, spawnTarget, yieldToBrowserFrame, (pct, label) => {
            setPreloadPct(pct);
            setPreloadLabel(label);
          });
          engine.applyPlayerSave(playerSave, !diedBeforeClose);
          if (diedBeforeClose) {
            engine.completeVillageRespawn();
            void flushPlayerProgress(true);
          }
          engine.connectOnline(playerSave.displayName || guest.displayName);
          engine.startGameplay();
          setScreen('playing');
        } finally {
          mapWarpBusyRef.current = false;
          setMapPreparing(false);
        }
      })();
    } else {
      engine.applyPlayerSave(playerSave, !diedBeforeClose);
      if (diedBeforeClose) {
        engine.respawnPlayer();
        void flushPlayerProgress(true);
      }
      engine.connectOnline(playerSave.displayName || guest.displayName);
      engine.startGameplay();
      setScreen('playing');
    }
  }, [engineReady, playerSave, flushPlayerProgress]);

  // Real-time autosave when gameplay stats, equipment, or position change + save on tab hide/leave
  useEffect(() => {
    if (screen !== 'playing') return;
    void flushPlayerProgress(false);
  }, [
    screen,
    hud.playerLevel,
    hud.playerExp,
    hud.playerHp,
    hud.monstersSlain,
    hud.bossesSlain,
    hud.manaHits,
    hud.highestDamage,
    hud.currentMapId,
    hud.coords.x,
    hud.coords.z,
    hud.inventory.gold,
    hud.inventory.hpPotions,
    hud.inventory.expPotions,
    hud.inventory.divineElixirs,
    hud.inventory.manaShards,
    hud.inventory.ancientKeys,
    hud.inventory.magicScrolls,
    hud.inventory.beastTrophies,
    hud.inventory.bossCores,
    hud.inventory.starterSets,
    hud.inventory.kings1Sets,
    hud.inventory.kings2Sets,
    hud.inventory.pieceCounts,
    hud.equippedSet,
    hud.equippedGear,
    hud.armorEquipped,
    hud.weaponMode,
    hud.isTransformed,
    cameraPreset,
    atmosphere,
    muted,
    settings,
    flushPlayerProgress,
  ]);

  useEffect(() => {
    const handleBeforeLeave = () => flushPlayerProgress(true);
    const handleVisibility = () => {
      if (document.visibilityState === 'hidden') {
        flushPlayerProgress(true);
      }
    };
    window.addEventListener('pagehide', handleBeforeLeave);
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', handleBeforeLeave);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [flushPlayerProgress]);

  // Handle Portal Warp with Map Scene Loading Overlay & Steady Bottom Progress Bar
  const handlePortalWarp = useCallback(
    async (portal: PortalDef) => {
      const engine = engineRef.current;
      if (!engine || mapWarpBusyRef.current) return;
      mapWarpBusyRef.current = true;

      const targetMeta = getFallbackWorldMap(portal.targetMapId);
      setPortalTransition({
        active: true,
        targetMapId: portal.targetMapId,
        targetMapName: portal.label || targetMeta.name,
        targetBiome: targetMeta.biome,
        progressPct: 8,
        statusLabel: `กำลังเตรียมเปิดประตูวาปสู่ "${portal.label || targetMeta.name}"...`,
      });

      try {
        const res = await loadWorldMapForPortal(portal.targetMapId, (pct, statusLabel) => {
          setPortalTransition((prev) => ({
            ...prev,
            progressPct: pct,
            statusLabel,
          }));
        });
        setMapData(res.mapData);
        setMapSource(res.source);

        await engine.transitionToMap(
          res.mapData,
          { x: portal.spawnX, z: portal.spawnZ, yaw: portal.spawnYaw },
          yieldToBrowserFrame,
          (pct, statusLabel) => {
            setPortalTransition((prev) => ({
              ...prev,
              targetMapId: res.mapData.mapId,
              targetMapName: res.mapData.name,
              targetBiome: res.mapData.biome,
              progressPct: pct,
              statusLabel,
            }));
          },
        );
        flushPlayerProgress(true);
      } catch (err) {
        console.error('Portal transition failed:', err);
        engine.setPortalTransitionBusy(false);
      } finally {
        setTimeout(() => {
          setPortalTransition(IDLE_PORTAL_TRANSITION);
          mapWarpBusyRef.current = false;
        }, 280);
      }
    },
    [flushPlayerProgress],
  );

  // On Death Respawn -> Always Return to Starter Safe Village (หมู่บ้านสเตมิน่า)
  const handleRespawn = useCallback(async () => {
    const engine = engineRef.current;
    if (!engine || mapWarpBusyRef.current) return;

    if (engine.getCurrentMapId() === VILLAGE_MAP_ID) {
      engine.respawnPlayer();
      flushPlayerProgress(true);
      return;
    }

    mapWarpBusyRef.current = true;
    const villageMeta = getFallbackWorldMap(VILLAGE_MAP_ID);
    setPortalTransition({
      active: true,
      targetMapId: VILLAGE_MAP_ID,
      targetMapName: villageMeta.name,
      targetBiome: villageMeta.biome,
      progressPct: 12,
      statusLabel: `กำลังนำอัศวินกลับไปฟื้นคืนพลังที่ "${villageMeta.name}"...`,
    });

    try {
      const res = await loadWorldMapForPortal(VILLAGE_MAP_ID, (pct, statusLabel) => {
        setPortalTransition((prev) => ({
          ...prev,
          progressPct: pct,
          statusLabel,
        }));
      });
      setMapData(res.mapData);
      setMapSource(res.source);

      await engine.transitionToMap(
        res.mapData,
        res.mapData.playerSpawn,
        yieldToBrowserFrame,
        (pct, statusLabel) => {
          setPortalTransition((prev) => ({
            ...prev,
            targetMapId: res.mapData.mapId,
            targetMapName: res.mapData.name,
            targetBiome: res.mapData.biome,
            progressPct: pct,
            statusLabel,
          }));
        },
      );
      engine.completeVillageRespawn();
      flushPlayerProgress(true);
    } catch (err) {
      console.error('Village respawn warp failed:', err);
      engine.respawnPlayer();
    } finally {
      setTimeout(() => {
        setPortalTransition(IDLE_PORTAL_TRANSITION);
        mapWarpBusyRef.current = false;
      }, 280);
    }
  }, [flushPlayerProgress]);

  useEffect(() => {
    engineRef.current?.setOnPortalEnter((portal) => {
      void handlePortalWarp(portal);
    });
  }, [handlePortalWarp, engineReady]);

  // Fullscreen status sync
  useEffect(() => {
    const syncFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', syncFs);
    return () => document.removeEventListener('fullscreenchange', syncFs);
  }, []);

  const requestLandscapeFullscreenAuto = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Ignore fullscreen denial in restricted iframe/browser policies
    }
    try {
      const orientation = window.screen?.orientation as unknown as {
        lock?: (mode: string) => Promise<void>;
      } | undefined;
      if (orientation?.lock) {
        await orientation.lock('landscape');
      }
    } catch {
      // Orientation lock requires fullscreen + mobile browser support
    }
  }, []);

  const enterLandscapeFullscreen = useCallback(async () => {
    await requestLandscapeFullscreenAuto();
    setEntryPromptOpen(false);
  }, [requestLandscapeFullscreenAuto]);

  // Enforce landscape orientation ONLY during active gameplay (Login screen displays in portrait)
  useEffect(() => {
    const checkOrientation = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      const shouldRequireRotate = screen === 'playing' && h > w && (isTouch || w < 760);
      setPortraitBlocked(shouldRequireRotate);
    };
    checkOrientation();
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', checkOrientation);
    return () => {
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', checkOrientation);
    };
  }, [screen]);

  // Fallback first-pointer auto landscape fullscreen during gameplay only
  useEffect(() => {
    if (screen !== 'playing' || isFullscreen || autoFsAttemptedRef.current) return;
    const onFirstPointer = () => {
      autoFsAttemptedRef.current = true;
      void requestLandscapeFullscreenAuto();
    };
    window.addEventListener('pointerdown', onFirstPointer, { once: true, passive: true });
    return () => window.removeEventListener('pointerdown', onFirstPointer);
  }, [screen, isFullscreen, requestLandscapeFullscreenAuto]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await requestLandscapeFullscreenAuto();
      }
    } catch {
      // Ignore fullscreen denial in embedded iframes
    }
  }, [requestLandscapeFullscreenAuto]);

  const handleStartGame = useCallback(() => {
    const guest = guestProfileRef.current;
    if (!engineReady || !engineRef.current || !guest || mapWarpBusyRef.current) return;
    appliedSaveUidRef.current = guest.uid;
    engineRef.current.applyPlayerSave(playerSave, playerSave.playerHp > 0);
    engineRef.current.connectOnline(playerSave.displayName || guest.displayName);
    engineRef.current.startGameplay();
    setScreen('playing');
    setEntryPromptOpen(false);
    autoFsAttemptedRef.current = false;
    void requestLandscapeFullscreenAuto();
  }, [engineReady, playerSave, requestLandscapeFullscreenAuto]);

  // HUD Callbacks
  const handleJoystickMove = useCallback((x: number, y: number) => {
    engineRef.current?.setJoystickInput(x, y);
  }, []);
  const handlePunch = useCallback(() => engineRef.current?.triggerAttack(), []);
  const handleJump = useCallback(() => engineRef.current?.triggerJump(), []);
  const handleSlide = useCallback(() => engineRef.current?.triggerSlide(), []);
  const handleToggleTransform = useCallback(() => {
    engineRef.current?.triggerTransform();
  }, []);
  const handleSkillTrigger = useCallback((slot: SkillSlot) => engineRef.current?.triggerSkill(slot), []);
  const handleUseQuickPotion = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const ok = engine.useInventoryItem('hp_potion') || engine.useInventoryItem('divine_elixir');
    if (ok) flushPlayerProgress(true);
  }, [flushPlayerProgress]);
  const handleSendChat = useCallback((channel: ChatChannel, text: string) => {
    engineRef.current?.sendChat(channel, text);
  }, []);
  const handleCameraPresetChange = useCallback(
    (preset: CameraPreset) => {
      setCameraPreset(preset);
      engineRef.current?.setCameraPreset(preset);
      prefsRef.current = { ...prefsRef.current, cameraPreset: preset };
      void flushPlayerProgress(true);
    },
    [flushPlayerProgress],
  );
  const handleZoomStep = useCallback((delta: number) => engineRef.current?.adjustZoomMultiplier(delta), []);
  const handleSetZoom = useCallback((mult: number) => engineRef.current?.setZoomMultiplier(mult), []);
  const handleAtmosphereChange = useCallback(
    (mode: AtmosphereMode) => {
      setAtmosphere(mode);
      engineRef.current?.setAtmosphere(mode);
      prefsRef.current = { ...prefsRef.current, atmosphere: mode };
      void flushPlayerProgress(true);
    },
    [flushPlayerProgress],
  );
  const handleToggleArmor = useCallback(() => {
    const next = !armorEquippedRef.current;
    engineRef.current?.setArmorEquipped(next);
    flushPlayerProgress(true);
  }, [flushPlayerProgress]);
  const handleEquipArmorSet = useCallback(
    (tier: ArmorSetTier): { ok: boolean; message: string } => {
      const res = engineRef.current?.equipArmorSet(tier) ?? {
        ok: false,
        message: 'ยังไม่พร้อมสวมใส่',
      };
      if (res.ok) {
        flushPlayerProgress(true);
      }
      return res;
    },
    [flushPlayerProgress],
  );
  const handleEquipGearPiece = useCallback(
    (piece: GearPieceSlot, tier: GearSlotTier): { ok: boolean; message: string } => {
      const res = engineRef.current?.equipGearPiece(piece, tier) ?? {
        ok: false,
        message: 'ยังไม่พร้อมสวมใส่',
      };
      if (res.ok) {
        flushPlayerProgress(true);
      }
      return res;
    },
    [flushPlayerProgress],
  );
  const handleWeaponModeChange = useCallback((mode: WeaponMode) => {
    engineRef.current?.setWeaponMode(mode);
    flushPlayerProgress(true);
  }, [flushPlayerProgress]);
  const handleUseItem = useCallback((itemId: BagItemId) => {
    const ok = engineRef.current?.useInventoryItem(itemId) ?? false;
    if (ok) {
      flushPlayerProgress(true);
    }
    return ok;
  }, [flushPlayerProgress]);
  const handleBuyShopItem = useCallback((itemId: 'hp_potion' | 'divine_elixir') => {
    const ok = engineRef.current?.buyShopItem(itemId, 1) ?? false;
    if (ok) flushPlayerProgress(true);
    return ok;
  }, [flushPlayerProgress]);
  const handleSellInventoryItem = useCallback(
    (itemId: BagItemId, sellAll = false) => {
      const ok = engineRef.current?.sellInventoryItem(itemId, sellAll) ?? false;
      if (ok) flushPlayerProgress(true);
      return ok;
    },
    [flushPlayerProgress],
  );
  const handleToggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      if (engineRef.current) {
        engineRef.current.sound.muted = next;
      }
      prefsRef.current = { ...prefsRef.current, muted: next };
      void flushPlayerProgress(true);
      return next;
    });
  }, [flushPlayerProgress]);
  const handleSettingsChange = useCallback(
    (updater: React.SetStateAction<GameSettings>) => {
      setSettings((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        prefsRef.current = {
          ...prefsRef.current,
          quality: next.quality,
          targetFps: next.targetFps,
          hdrEnabled: next.hdrEnabled,
          freezeScenery: next.freezeScenery,
          showProfiler: next.showProfiler,
        };
        void flushPlayerProgress(true);
        return next;
      });
    },
    [flushPlayerProgress],
  );
  const handleDismissEntryPrompt = useCallback(() => setEntryPromptOpen(false), []);
  const handleSetGrassCullDistance = useCallback(
    (m: number) => engineRef.current?.setGrassCullDistance(m),
    [],
  );
  const handleSetGrassLodDistance = useCallback(
    (m: number) => engineRef.current?.setGrassLodDistance(m),
    [],
  );
  const handleSetGrassEnabled = useCallback(
    (on: boolean) => engineRef.current?.setGrassEnabled(on),
    [],
  );

  return (
    <main className="relative h-[100dvh] w-screen overflow-hidden bg-[#07090e]">
      {/* Live 3D Three.js Viewport */}
      <div
        ref={canvasHostRef}
        className="h-full w-full"
        aria-label="พื้นที่เล่นเกม 3D Aetherknight"
      />

      {/* Loading / Direct Entry Overlay (No Login Required) */}
      {screen === 'home' && (
        <HomeScreen
          mapData={mapData}
          mapSource={mapSource}
          preloadPct={preloadPct}
          preloadLabel={preloadLabel}
          preloadLoadedMb={preloadLoadedMb}
          preloadTotalMb={preloadTotalMb}
          isReady={engineReady && !mapPreparing}
          mapPreparing={mapPreparing}
          playerSave={playerSave}
          onStartGame={handleStartGame}
        />
      )}

      {/* Active In-Game HUD + Map Loading Overlay */}
      {screen === 'playing' && (
        <GameHUD
          hud={hud}
          playerName={playerSave.displayName || guestProfileRef.current?.displayName}
          chatMessages={chatMessages}
          cameraPreset={cameraPreset}
          atmosphere={atmosphere}
          armorEquipped={hud.armorEquipped}
          muted={muted}
          isFullscreen={isFullscreen}
          entryPromptOpen={entryPromptOpen}
          portalTransition={portalTransition}
          settings={settings}
          onSettingsChange={handleSettingsChange}
          onEnterLandscapeFullscreen={enterLandscapeFullscreen}
          onDismissEntryPrompt={handleDismissEntryPrompt}
          onUsePortal={(portal) => {
            void handlePortalWarp(portal);
          }}
          onJoystickMove={handleJoystickMove}
          onPunch={handlePunch}
          onJump={handleJump}
          onSlide={handleSlide}
          onToggleTransform={handleToggleTransform}
          onSkillTrigger={handleSkillTrigger}
          onUseQuickPotion={handleUseQuickPotion}
          onSendChat={handleSendChat}
          onCameraPresetChange={handleCameraPresetChange}
          onZoomStep={handleZoomStep}
          onSetZoom={handleSetZoom}
          onToggleFullscreen={toggleFullscreen}
          onAtmosphereChange={handleAtmosphereChange}
          onToggleArmor={handleToggleArmor}
          onWeaponModeChange={handleWeaponModeChange}
          onUseItem={handleUseItem}
          onEquipArmorSet={handleEquipArmorSet}
          onEquipGearPiece={handleEquipGearPiece}
          onBuyShopItem={handleBuyShopItem}
          onSellInventoryItem={handleSellInventoryItem}
          onToggleMute={handleToggleMute}
          onRespawn={handleRespawn}
          onSetGrassCullDistance={handleSetGrassCullDistance}
          onSetGrassLodDistance={handleSetGrassLodDistance}
          onSetGrassEnabled={handleSetGrassEnabled}
        />
      )}

      {/* Mobile Portrait Blocker: Forces Landscape Orientation during Gameplay */}
      {screen === 'playing' && portraitBlocked && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="บังคับหมุนหน้าจอเป็นแนวนอน"
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#06080e]/95 px-6 text-center text-amber-50"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <div className="knight-panel flex max-w-sm flex-col items-center rounded-2xl p-6">
            <div className="mb-3 flex items-center gap-2 text-amber-300">
              <Smartphone className="h-8 w-8 rotate-90" aria-hidden="true" />
              <RotateCw className="h-6 w-6 animate-spin" style={{ animationDuration: '4s' }} aria-hidden="true" />
            </div>
            <h2 className="font-display text-lg font-black tracking-wide text-amber-200">
              กรุณาหมุนหน้าจอเป็นแนวนอน
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-amber-100/80">
              เกม Aetherknight รองรับการแสดงผลแบบแนวนอนเต็มจอเพื่อความสมจริงของระบบต่อสู้และห้องแชทออนไลน์
            </p>
            <button
              type="button"
              onClick={() => void requestLandscapeFullscreenAuto()}
              className="knight-btn mt-4 inline-flex items-center gap-2 rounded-xl border border-amber-200/80 bg-gradient-to-b from-amber-300 via-amber-400 to-amber-600 px-5 py-2.5 text-xs font-extrabold text-stone-950 shadow-lg"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
              <span>เข้าสู่โหมดแนวนอนเต็มจอ</span>
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

export default App;
