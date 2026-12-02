import { FulfillmentStatus } from '@core/models';
import { BadgeTone } from './badge.component';

export function orderStatusTone(status: FulfillmentStatus): BadgeTone {
  switch (status) {
    case 'ready_to_pack':
    case 'awaiting_carrier':
      return 'success-soft';
    case 'in_transit':
    case 'out_for_delivery':
      return 'info';
    case 'delivered':
      return 'success';
    case 'on_hold':
      return 'critical-solid';
    case 'pending':
      return 'warning';
    default:
      return 'neutral';
  }
}
