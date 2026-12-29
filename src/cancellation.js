export const hasStarted = (date, startTime, now = new Date()) => new Date(`${date}T${startTime}`) <= now;
