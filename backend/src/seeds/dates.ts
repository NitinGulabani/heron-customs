import { calculateDeadline } from "@/lib/datetime";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const SEARCH_DAYS = 90;

const addHours = (date: Date, hours: number) => new Date(date.getTime() + hours * HOUR);
const addDays = (date: Date, days: number) => new Date(date.getTime() + days * DAY);
const toDay = (date: Date) => new Date(`${date.toISOString().slice(0, 10)}T00:00:00.000Z`);

type SeedPort = { id: number; timezone: string; cutOffTime: string };

type Shipment = { portId: number; arrivalDate: Date; deadlineAt: Date };

// The real deadlines of shipments that arrive around now, earliest first.
// Searching them keeps every seeded deadline true to its port and lead days.
const findShipments = (ports: SeedPort[], leadDays: number, now: Date): Shipment[] => {
  const today = toDay(now);

  return ports
    .flatMap(({ id: portId, timezone, cutOffTime }) =>
      Array.from({ length: SEARCH_DAYS * 2 }, (_, index) => {
        const arrivalDate = addDays(today, index - SEARCH_DAYS);
        const deadlineAt = calculateDeadline({ arrivalDate, timezone, cutOffTime, leadDays });
        return { portId, arrivalDate, deadlineAt };
      }),
    )
    .sort((a, b) => a.deadlineAt.getTime() - b.deadlineAt.getTime());
};

const required = (shipment?: Shipment) => {
  if (!shipment) throw new Error("No port has a deadline near the date that the demo data needs");
  return shipment;
};

const lastBefore = (shipments: Shipment[], time: Date) => {
  return required(shipments.filter(({ deadlineAt }) => deadlineAt < time).at(-1));
};

const firstAfter = (shipments: Shipment[], time: Date) => {
  return required(shipments.find(({ deadlineAt }) => deadlineAt > time));
};

// The latest deadline in the next 24 hours, so that it stays Due soon for as
// long as possible. There is none on some weekends, because deadlines are on
// working days. Then the next one is used, and it becomes Due soon later.
const dueSoon = (shipments: Shipment[], now: Date) => {
  const next = firstAfter(shipments, now);
  const last = lastBefore(shipments, addDays(now, 1));
  return last.deadlineAt > now ? last : next;
};

export { addDays, addHours, dueSoon, findShipments, firstAfter, lastBefore, toDay };
export type { SeedPort };
