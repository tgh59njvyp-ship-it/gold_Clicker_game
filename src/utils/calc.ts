import { Upgrade } from '../types';

/**
 * Calculates total cost for purchasing N levels of an upgrade starting from currentLevel
 */
export function getBulkCost(upgrade: Upgrade, buyCount: number): number {
  const r = upgrade.costMultiplier;
  const currentCost = upgrade.baseCost * Math.pow(r, upgrade.level);

  if (buyCount <= 1) return Math.floor(currentCost);

  // Geometric series sum: A * (r^N - 1) / (r - 1)
  const total = currentCost * (Math.pow(r, buyCount) - 1) / (r - 1);
  return Math.floor(total);
}

/**
 * Calculates max affordable levels for an upgrade given available energy
 */
export function getMaxAffordableLevels(upgrade: Upgrade, currentEnergy: number): number {
  const r = upgrade.costMultiplier;
  const currentCost = upgrade.baseCost * Math.pow(r, upgrade.level);

  if (currentEnergy < currentCost) return 0;

  // Solving for N in: currentCost * (r^N - 1) / (r - 1) <= currentEnergy
  const val = 1 + (currentEnergy * (r - 1)) / currentCost;
  if (val <= 0) return 0;

  const N = Math.floor(Math.log(val) / Math.log(r));
  return Math.max(1, N);
}
