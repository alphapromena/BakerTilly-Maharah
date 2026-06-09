import type { TrackingStatus } from "@/lib/types";

export interface TrackingFilters {
  facilities: string[];
  buildings: string[];
  sectors: string[];
  nationalities: string[];
  statuses: TrackingStatus[];
  /** minutes: 1 | 5 | 15 | 60 */
  lastUpdateMin: number;
  withTasks: boolean;
}

export const DEFAULT_FILTERS: TrackingFilters = {
  facilities: [],
  buildings: [],
  sectors: [],
  nationalities: [],
  statuses: [],
  lastUpdateMin: 60,
  withTasks: false,
};

export const LAST_UPDATE_STEPS = [1, 5, 15, 60];
