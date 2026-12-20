export type DeliveryStatus = 'in_transit' | 'delivered' | 'not_delivered_today';

export interface TrackingSnapshot {
  status: DeliveryStatus;
  aheadCount: number;
  deliveredAt: string | null;
}

export interface SimulatorStop {
  position: number;
  delivered: boolean;
  skippedToday: boolean;
  isDemoRecipient: boolean;
}

export interface SimulatorState {
  stops: SimulatorStop[];
  dayEnded: boolean;
  connectionFailure: boolean;
}
