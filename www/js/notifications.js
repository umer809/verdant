import { waterStatus } from "./store.js";

const plugin = () => globalThis.Capacitor?.Plugins?.LocalNotifications || null;
export const isNative = () => !!globalThis.Capacitor?.isNativePlatform?.();

function numericId(str = "") {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return Math.abs(h) % 2147483000;
}

export async function ensureChannel() {
  const ln = plugin();
  if (!ln) return false;
  try {
    await ln.createChannel({
      id: "care",
      name: "Plant care",
      description: "Watering and care reminders from Verdant",
      importance: 4,
      visibility: 1,
      sound: "default",
      vibration: true,
      lights: true,
      lightColor: "#B8F04A"
    });
    return true;
  } catch { return false; }
}

export async function requestPermission() {
  const ln = plugin();
  if (!ln) {
    if ("Notification" in window) {
      try { return (await Notification.requestPermission()) === "granted"; } catch { return false; }
    }
    return false;
  }
  try {
    const res = await ln.requestPermissions();
    return res.display === "granted";
  } catch { return false; }
}

export async function checkPermission() {
  const ln = plugin();
  if (!ln) return "Notification" in window ? Notification.permission : "unsupported";
  try { return (await ln.checkPermissions()).display; } catch { return "unknown"; }
}

export async function syncReminders(plants, hour = 9) {
  const ln = plugin();
  if (!ln) return { mode: "web", count: 0 };
  if ((await checkPermission()) !== "granted") return { mode: "denied", count: 0 };
  await ensureChannel();
  try {
    const pending = await ln.getPending();
    if (pending?.notifications?.length) {
      await ln.cancel({ notifications: pending.notifications.map((n) => ({ id: n.id })) });
    }
    const list = [];
    plants.forEach((p) => {
      const st = waterStatus(p);
      const next = new Date();
      next.setHours(hour, 0, 0, 0);
      next.setDate(next.getDate() + Math.max(0, st.days));
      if (next.getTime() <= Date.now()) next.setDate(next.getDate() + 1);
      list.push({
        id: numericId(p.id + p.lastWatered),
        title: `Time to water ${p.nickname}`,
        body: `Your ${p.nickname} is due for a drink. Tap to log it and keep the streak alive.`,
        schedule: { at: next, allowWhileIdle: true },
        channelId: "care",
        smallIcon: "ic_stat_leaf",
        iconColor: "#B8F04A",
        autoCancel: true
      });
    });
    if (list.length) await ln.schedule({ notifications: list.slice(0, 40) });
    return { mode: "native", count: list.length };
  } catch (e) {
    return { mode: "error", count: 0 };
  }
}

export async function instantReminder() {
  const ln = plugin();
  if (ln && (await checkPermission()) === "granted") {
    await ensureChannel();
    await ln.schedule({
      notifications: [{
        id: 424242,
        title: "Verdant is looking out for you",
        body: "Reminders are working. We'll nudge you when a plant is thirsty.",
        schedule: { at: new Date(Date.now() + 5000) },
        channelId: "care",
        smallIcon: "ic_stat_leaf",
        iconColor: "#B8F04A"
      }]
    });
    return true;
  }
  if ("Notification" in window && Notification.permission === "granted") {
    new Notification("Verdant", { body: "Reminders are working. We'll nudge you when a plant is thirsty." });
    return true;
  }
  return false;
}
