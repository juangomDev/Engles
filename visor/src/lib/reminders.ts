import { LocalNotifications } from '@capacitor/local-notifications';
import type { ReminderSettings } from '../types/progress';
import { isNativePlatform } from './platform';

export interface ParsedTime {
  hour: number;
  minute: number;
}

export interface DailyReminderSpec {
  id: number;
  title: string;
  body: string;
  hour: number;
  minute: number;
}

export function parseTimeString(value: string | null | undefined): ParsedTime | null {
  if (!value || typeof value !== 'string') return null;
  const match = value.trim().match(/^(\d{1,2}):(\d{2})$/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return { hour, minute };
}

export function buildDailyReminderSpecs(
  settings: ReminderSettings,
  dueCount: number
): DailyReminderSpec[] {
  if (!settings.activo) return [];

  const specs: DailyReminderSpec[] = [];
  const t1 = parseTimeString(settings.hora1);
  const t2 = parseTimeString(settings.hora2);

  const body =
    dueCount > 0
      ? `Tienes ${dueCount} ${dueCount === 1 ? 'tarjeta' : 'tarjetas'} SRS listas para un repaso rápido de 5 min.`
      : 'Aprovecha 5 minutos en tu tiempo libre para practicar inglés con audio y shadowing.';

  if (t1) {
    specs.push({
      id: 1001,
      title: 'Estudio de Inglés · Tu repaso SRS',
      body,
      hour: t1.hour,
      minute: t1.minute,
    });
  }

  if (t2 && (!t1 || t2.hour !== t1.hour || t2.minute !== t1.minute)) {
    specs.push({
      id: 1002,
      title: 'Estudio de Inglés · Segundo repaso del día',
      body,
      hour: t2.hour,
      minute: t2.minute,
    });
  }

  return specs;
}

export interface ReminderSyncOutcome {
  ok: boolean;
  message: string;
}

export async function syncNativeReminders(
  settings: ReminderSettings,
  dueCount: number
): Promise<ReminderSyncOutcome> {
  if (!isNativePlatform()) {
    return {
      ok: true,
      message: settings.activo
        ? 'Horarios guardados. Las notificaciones nativas se activan al instalar la app en Android.'
        : 'Recordatorios desactivados.',
    };
  }

  try {
    await LocalNotifications.cancel({ notifications: [{ id: 1001 }, { id: 1002 }] });

    if (!settings.activo) {
      return { ok: true, message: 'Recordatorios locales desactivados en Android.' };
    }

    let perms = await LocalNotifications.checkPermissions();
    if (perms.display !== 'granted') {
      perms = await LocalNotifications.requestPermissions();
    }
    if (perms.display !== 'granted') {
      return {
        ok: false,
        message: 'Permiso de notificaciones denegado en Android. Actívalo en Ajustes del teléfono.',
      };
    }

    const specs = buildDailyReminderSpecs(settings, dueCount);
    if (specs.length === 0) {
      return { ok: false, message: 'Ingresa al menos un horario válido (HH:MM).' };
    }

    await LocalNotifications.schedule({
      notifications: specs.map((spec) => ({
        id: spec.id,
        title: spec.title,
        body: spec.body,
        schedule: {
          on: { hour: spec.hour, minute: spec.minute },
          repeats: true,
          allowWhileIdle: true,
        },
      })),
    });

    return {
      ok: true,
      message: `Listo: ${specs.length} ${specs.length === 1 ? 'recordatorio diario programado' : 'recordatorios diarios programados'} en Android.`,
    };
  } catch {
    return {
      ok: false,
      message: 'No se pudieron programar las notificaciones locales en este dispositivo.',
    };
  }
}

export async function sendTestNotificationNow(): Promise<ReminderSyncOutcome> {
  if (!isNativePlatform()) {
    return {
      ok: false,
      message: 'La prueba de notificación nativa funciona dentro del .apk instalado en Android.',
    };
  }
  try {
    let perms = await LocalNotifications.checkPermissions();
    if (perms.display !== 'granted') {
      perms = await LocalNotifications.requestPermissions();
    }
    if (perms.display !== 'granted') {
      return { ok: false, message: 'Activa el permiso de notificaciones primero.' };
    }
    await LocalNotifications.schedule({
      notifications: [
        {
          id: 1999,
          title: 'Estudio de Inglés · Prueba de recordatorio',
          body: '¡Tus recordatorios locales offline de SRS están funcionando!',
          schedule: { at: new Date(Date.now() + 2000) },
        },
      ],
    });
    return { ok: true, message: 'Notificación de prueba enviada (aparecerá en ~2 segundos).' };
  } catch {
    return { ok: false, message: 'No se pudo enviar la notificación de prueba.' };
  }
}
