import { useMemo } from 'react';
import { Item, Owner, Status } from '../types';
import { generateIntelligenceReport } from '../utils/riskEngine';

export function useIntelligence(items: Item[], statuses: Status[], owners: Owner[]) {
  return useMemo(
    () => generateIntelligenceReport(items, statuses, owners),
    [items, statuses, owners]
  );
}
