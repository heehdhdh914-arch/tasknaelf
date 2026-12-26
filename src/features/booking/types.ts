export type SlotStatus = 'available' | 'booked' | 'mine';

export type Slot = {
  id: string;
  start: string;
  end: string;
  status: SlotStatus;
  bookingId?: string;
};
