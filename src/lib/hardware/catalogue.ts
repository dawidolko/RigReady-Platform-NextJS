/*
 * The hardware lists the visitor picks from, and the scores behind them.
 *
 * Parts sold today come from the ZbudujKompa snapshot (data/zbudujkompa.json)
 * with their scores and Polish price bands; older parts come from the tier
 * table. Both end up on one scale, so a requirement and a build compare
 * directly.
 */

import type { CataloguePart, HardwareOption } from '../types.ts';
import { cpuTiers, gpuTiers, type TierEntry } from './tiers.ts';

export type ZbudujKompaSnapshot = {
  commit: string;
  fetchedAt: string;
  cpus: {
    id: string;
    name: string;
    brand: string;
    socket: string;
    memory: string[];
    gamingScore: number;
    price: CataloguePart['price'];
  }[];
  gpus: {
    id: string;
    name: string;
    brand: string;
    performanceScore: number;
    vram: number;
    price: CataloguePart['price'];
  }[];
  ram: {
    id: string;
    name: string;
    brand: string;
    type: string;
    capacity: number;
    price: CataloguePart['price'];
  }[];
  storage: {
    id: string;
    name: string;
    brand: string;
    kind: string;
    capacity: number;
    price: CataloguePart['price'];
  }[];
};

export function createCatalogue(snapshot: ZbudujKompaSnapshot) {
  const zkScores = new Map<string, number>([
    ...snapshot.cpus.map((cpu) => [cpu.id, cpu.gamingScore] as const),
    ...snapshot.gpus.map((gpu) => [gpu.id, gpu.performanceScore] as const),
  ]);

  const scoreOf = (entry: TierEntry): number | undefined =>
    entry.zk ? zkScores.get(entry.zk) : entry.score;

  const options = (table: TierEntry[]): HardwareOption[] =>
    table
      .filter((entry) => entry.selectable)
      .map((entry) => ({
        id: entry.id,
        label: entry.label,
        group: entry.group,
        score: scoreOf(entry) ?? 0,
        fromCatalogue: Boolean(entry.zk && zkScores.has(entry.zk)),
      }))
      .filter((option) => option.score > 0);

  const parts: CataloguePart[] = [
    ...snapshot.cpus.map((cpu) => ({
      id: cpu.id,
      kind: 'cpu' as const,
      name: cpu.name,
      brand: cpu.brand,
      score: cpu.gamingScore,
      socket: cpu.socket,
      memory: cpu.memory,
      price: cpu.price,
    })),
    ...snapshot.gpus.map((gpu) => ({
      id: gpu.id,
      kind: 'gpu' as const,
      name: gpu.name,
      brand: gpu.brand,
      score: gpu.performanceScore,
      price: gpu.price,
    })),
    ...snapshot.ram.map((kit) => ({
      id: kit.id,
      kind: 'ram' as const,
      name: kit.name,
      brand: kit.brand,
      type: kit.type,
      capacity: kit.capacity,
      price: kit.price,
    })),
  ];

  return {
    scoreOf,
    cpuOptions: options(cpuTiers),
    gpuOptions: options(gpuTiers),
    parts,
    commit: snapshot.commit,
    fetchedAt: snapshot.fetchedAt,
  };
}

export type Catalogue = ReturnType<typeof createCatalogue>;
