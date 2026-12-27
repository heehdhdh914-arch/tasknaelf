export type SlotStatus = 'available' | 'booked' | 'mine';

export type Slot = {
  id: string;
  startAt: number;
  start: string;
  end: string;
  status: SlotStatus;
  bookingId?: string;
};
