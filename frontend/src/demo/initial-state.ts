/**
 * Estado inicial da demonstração: os dados fictícios de cada serviço para o dia.
 * Normalmente roda num worker (seed/seed.worker.ts), fora da thread principal.
 */
import { buildSeedDataset } from '@backend/libs/common/src/seed/dataset';
import { STATE_VERSION, type DemoState, type SeedContext } from './core/state';
import { seedClinical } from './modules/clinical';
import { seedEngagement } from './modules/engagement';
import { seedIdentity } from './modules/identity';
import { seedInventory } from './modules/inventory';
import { seedNotification } from './modules/notification';
import { seedScheduling } from './modules/scheduling';

export function createInitialState(today: string): DemoState {
  const ctx: SeedContext = { dataset: buildSeedDataset(today), today };
  return {
    version: STATE_VERSION,
    seededOn: today,
    identity: seedIdentity(ctx),
    scheduling: seedScheduling(ctx),
    clinical: seedClinical(ctx),
    inventory: seedInventory(ctx),
    engagement: seedEngagement(ctx),
    notification: seedNotification(ctx),
    audit: [],
  };
}
