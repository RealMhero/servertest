import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const KNOWN_MODEL_BYTES: Record<string, number> = {
  '/models/hero-v1.glb': 2630460,
  '/models/ammorlv1-v1.glb': 2907172,
  '/models/armorrlv20-v2.glb': 3722532,
  '/models/aura-v1.glb': 3672184,
  '/models/flyaura-v1.glb': 3134428,
  '/models/tonmai1-v1.glb': 1975948,
  '/models/mon3.glb': 23672476,
  '/models/mon6-v1.glb': 7291416,
  '/models/mon11-v1.glb': 7883880,
  '/models/boss15.glb': 22156860,
  '/models/mon20-v1.glb': 18389588,
  '/models/mon24-v1.glb': 12628756,
  '/models/mon27-v1.glb': 14362116,
  '/models/boss31-v1.glb': 18518188,
  '/models/mon33-v1.glb': 18002972,
  '/models/mon37-v1.glb': 20468836,
  '/models/mon44-v1.glb': 19823940,
  '/models/boss50-v1.glb': 20817364,
};

export const ALL_PRELOAD_MODEL_URLS = Object.keys(KNOWN_MODEL_BYTES);

export const TOTAL_KNOWN_MODEL_BYTES = Object.values(KNOWN_MODEL_BYTES).reduce(
  (sum, bytes) => sum + bytes,
  0,
);

export const BYTES_PER_MB = 1024 * 1024;

export function bytesToMb(bytes: number): number {
  return Math.max(0, bytes) / BYTES_PER_MB;
}

export function getKnownModelBytes(url: string): number {
  return KNOWN_MODEL_BYTES[url] ?? 4 * BYTES_PER_MB;
}

export interface ByteDownloadSnapshot {
  loadedBytes: number;
  totalBytes: number;
  loadedMb: number;
  totalMb: number;
  fraction: number;
}

export class ModelByteProgressTracker {
  private readonly loadedByUrl = new Map<string, number>();
  private readonly totalByUrl = new Map<string, number>();

  constructor(urls: readonly string[] = ALL_PRELOAD_MODEL_URLS) {
    for (const url of urls) {
      this.loadedByUrl.set(url, 0);
      this.totalByUrl.set(url, getKnownModelBytes(url));
    }
  }

  public update(url: string, loaded: number, total?: number): ByteDownloadSnapshot {
    const prevTotal = this.totalByUrl.get(url) ?? getKnownModelBytes(url);
    const resolvedTotal = Math.max(prevTotal, total ?? 0, loaded);
    this.totalByUrl.set(url, resolvedTotal);
    const prevLoaded = this.loadedByUrl.get(url) ?? 0;
    this.loadedByUrl.set(url, Math.max(prevLoaded, Math.min(resolvedTotal, loaded)));
    return this.getSnapshot();
  }

  public complete(url: string): ByteDownloadSnapshot {
    const total = this.totalByUrl.get(url) ?? getKnownModelBytes(url);
    this.loadedByUrl.set(url, total);
    return this.getSnapshot();
  }

  public getSnapshot(): ByteDownloadSnapshot {
    let loadedBytes = 0;
    let totalBytes = 0;
    for (const [url, total] of this.totalByUrl.entries()) {
      totalBytes += total;
      loadedBytes += Math.min(total, this.loadedByUrl.get(url) ?? 0);
    }
    const safeTotal = Math.max(1, totalBytes);
    return {
      loadedBytes,
      totalBytes: safeTotal,
      loadedMb: bytesToMb(loadedBytes),
      totalMb: bytesToMb(safeTotal),
      fraction: Math.min(1, Math.max(0, loadedBytes / safeTotal)),
    };
  }
}

export async function fetchArrayBufferWithProgress(
  url: string,
  onBytes?: (loaded: number, total: number) => void,
): Promise<ArrayBuffer> {
  const fallbackBytes = getKnownModelBytes(url);
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`Failed to fetch asset "${url}" (${res.status} ${res.statusText})`);
  }

  const headerLen = Number(res.headers.get('content-length') ?? '0');
  const isCompressed = Boolean(res.headers.get('content-encoding'));
  // Streamed chunks reflect decompressed GLB size; avoid smaller compressed header-length underestimating total.
  const expectedTotal =
    !isCompressed && Number.isFinite(headerLen) && headerLen > 0
      ? headerLen
      : fallbackBytes;

  if (!res.body) {
    const buf = await res.arrayBuffer();
    const finalTotal = Math.max(expectedTotal, buf.byteLength);
    onBytes?.(finalTotal, finalTotal);
    return buf;
  }

  const reader = res.body.getReader();
  const chunks: Uint8Array[] = [];
  let loaded = 0;
  let lastEmitAt = 0;

  onBytes?.(0, expectedTotal);

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;
    chunks.push(value);
    loaded += value.byteLength;

    const now = performance.now();
    if (now - lastEmitAt >= 45) {
      lastEmitAt = now;
      const reportedTotal = Math.max(expectedTotal, loaded);
      onBytes?.(loaded, reportedTotal);
    }
  }

  const merged = new Uint8Array(loaded);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  const finalTotal = Math.max(expectedTotal, loaded);
  onBytes?.(finalTotal, finalTotal);
  return merged.buffer;
}

export function parseGlbArrayBuffer(
  loader: GLTFLoader,
  buffer: ArrayBuffer,
  resourcePath = '',
): Promise<GLTF> {
  return new Promise<GLTF>((resolve, reject) => {
    loader.parse(buffer, resourcePath, resolve, reject);
  });
}
