/**
 * Logique de disponibilité des créneaux et terrains.
 *
 * Les disponibilités sont récupérées en temps réel depuis les APIs ERP :
 *  - Agadir      : https://padelcenter.site/api/availability
 *  - Universiapolis : https://univ.padelcenter.site/api/availability
 *
 * Les tarifs et la logique heures pleines/creuses restent gérés côté site.
 */

import { AGADIR } from './business-info';

export type SlotKind = 'off-peak' | 'peak';

export interface TimeSlot {
  /** Index unique pour identifier le créneau dans la journée */
  index: number;
  /** Heure de début, format "09:30" */
  start: string;
  /** Heure de fin, format "11:00" */
  end: string;
  /** Type tarifaire */
  kind: SlotKind;
  /** Prix du terrain en DHS pour ce créneau */
  pricePerCourt: number;
}

// Créneaux d'un jour de semaine standard (Lun-Ven, hors jours fériés)
const WEEKDAY_SLOTS: TimeSlot[] = [
  { index: 0, start: '09:30', end: '11:00', kind: 'off-peak', pricePerCourt: AGADIR.pricing.offPeakPerCourt },
  { index: 1, start: '11:00', end: '12:30', kind: 'off-peak', pricePerCourt: AGADIR.pricing.offPeakPerCourt },
  { index: 2, start: '12:30', end: '14:00', kind: 'off-peak', pricePerCourt: AGADIR.pricing.offPeakPerCourt },
  { index: 3, start: '14:00', end: '15:30', kind: 'off-peak', pricePerCourt: AGADIR.pricing.offPeakPerCourt },
  { index: 4, start: '15:30', end: '17:00', kind: 'off-peak', pricePerCourt: AGADIR.pricing.offPeakPerCourt },
  { index: 5, start: '17:00', end: '18:30', kind: 'peak', pricePerCourt: AGADIR.pricing.peakPerCourt },
  { index: 6, start: '18:30', end: '20:00', kind: 'peak', pricePerCourt: AGADIR.pricing.peakPerCourt },
  { index: 7, start: '20:00', end: '21:30', kind: 'peak', pricePerCourt: AGADIR.pricing.peakPerCourt },
  { index: 8, start: '21:30', end: '23:00', kind: 'peak', pricePerCourt: AGADIR.pricing.peakPerCourt },
];

// Créneaux d'un jour "peak" (week-end ou férié) : TOUT en heures pleines
const PEAK_DAY_SLOTS: TimeSlot[] = WEEKDAY_SLOTS.map((s) => ({
  ...s,
  kind: 'peak',
  pricePerCourt: AGADIR.pricing.peakPerCourt,
}));

/**
 * Jours fériés marocains à DATE FIXE (format 'MM-DD').
 * Valables tous les ans : rien à mettre à jour.
 */
const FIXED_HOLIDAYS: string[] = [
  '01-01', // Jour de l'an
  '01-11', // Manifeste de l'indépendance
  '01-14', // Nouvel An amazigh
  '05-01', // Fête du travail
  '07-30', // Fête du Trône
  '08-14', // Journée Oued Ed-Dahab
  '08-20', // Révolution du Roi et du Peuple
  '08-21', // Fête de la Jeunesse
  '10-31', // Fête de l'Unité (Aïd Al Wahda)
  '11-06', // Marche Verte
  '11-18', // Fête de l'Indépendance
];

/**
 * Fêtes religieuses (format 'YYYY-MM-DD'), à compléter CHAQUE ANNÉE.
 * Dates 2027 PRÉVISIONNELLES : elles dépendent de la lune et peuvent bouger
 * d'un jour. À vérifier à l'annonce du ministère des Habous.
 */
const RELIGIOUS_HOLIDAYS: string[] = [
  '2027-03-10', // Aïd al-Fitr
  '2027-03-11', // Aïd al-Fitr (2e jour)
  '2027-05-17', // Aïd al-Adha
  '2027-05-18', // Aïd al-Adha (2e jour)
  '2027-06-06', // 1er Moharram
  '2027-08-15', // Aïd al-Mawlid
  '2027-08-16', // Aïd al-Mawlid (2e jour)
];

// URLs des 2 endpoints ERP
const API_URLS: Record<string, string> = {
  agadir: 'https://padelcenter.site/api/availability',
  universiapolis: 'https://univ.padelcenter.site/api/availability',
};

// Type de la réponse API — exporté pour les composants
export interface ApiSlot {
  start: string;
  end: string;
  availableCourts: number[];
}

export interface ApiDay {
  date: string;
  slots: ApiSlot[];
}

export interface ApiResponse {
  club: string;
  totalCourts: number;
  days: ApiDay[];
  generatedAt: string;
}

// Alias pour clarté dans les composants
export type ApiAvailability = ApiResponse;

// Temps d'attente maximum de l'ERP avant d'afficher le message WhatsApp
const API_TIMEOUT_MS = 8_000;

/**
 * Récupère les disponibilités depuis l'API ERP pour un club donné.
 * AUCUN cache : l'ERP est interrogé à chaque ouverture de la page.
 * (Un cache ici figeait les pages et affichait des créneaux déjà pris.)
 */
export async function fetchAvailability(clubSlug: string): Promise<ApiResponse | null> {
  const url = API_URLS[clubSlug];
  if (!url) return null;

  try {
    const res = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
      signal: AbortSignal.timeout(API_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    return (await res.json()) as ApiResponse;
  } catch {
    return null;
  }
}

// ============================================================================
// Fonctions utilitaires (date, jours fériés, peak day)
// ============================================================================

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isHoliday(date: Date): boolean {
  const iso = toIsoDate(date);
  return FIXED_HOLIDAYS.includes(iso.slice(5)) || RELIGIOUS_HOLIDAYS.includes(iso);
}

export function isWeekend(date: Date): boolean {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function isPeakDay(date: Date): boolean {
  return isWeekend(date) || isHoliday(date);
}

/**
 * Renvoie la liste de TOUS les créneaux possibles pour une date donnée
 * (avec tarifs, sans tenir compte des disponibilités).
 */
export function getSlotsForDate(date: Date): TimeSlot[] {
  return isPeakDay(date) ? PEAK_DAY_SLOTS : WEEKDAY_SLOTS;
}

// ============================================================================
// Fonctions de disponibilité — basées sur les données API
// ============================================================================

/**
 * Renvoie true si au moins un créneau est disponible sur ce jour
 * selon les données API. Renvoie false si le jour est passé ou si
 * tous les créneaux sont complets.
 */
export function isDayAvailableFromApi(
  apiData: ApiResponse,
  date: Date
): boolean {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(date);
  target.setHours(0, 0, 0, 0);
  if (target.getTime() < today.getTime()) return false;

  const dateStr = toIsoDate(date);
  const day = apiData.days.find((d) => d.date === dateStr);
  if (!day) return false;

  return day.slots.some((s) => s.availableCourts.length > 0 && isSlotInFuture(date, s.start));
}

/**
 * Renvoie true si le créneau est dans le futur (filtre les créneaux passés du jour J).
 */
function isSlotInFuture(date: Date, slotStart: string): boolean {
  const now = new Date();
  const today = toIsoDate(now);
  const dateStr = toIsoDate(date);
  // Si ce n'est pas aujourd'hui, le créneau est forcément dans le futur
  if (dateStr !== today) return true;
  // Comparer l'heure actuelle avec l'heure de début du créneau
  const [slotHour, slotMin] = slotStart.split(':').map(Number);
  const slotMinutes = slotHour * 60 + slotMin;
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return slotMinutes > nowMinutes;
}

/**
 * Renvoie true si le créneau a au moins un terrain disponible ET est dans le futur.
 */
export function isSlotAvailableFromApi(
  apiData: ApiResponse,
  date: Date,
  slotIndex: number
): boolean {
  const dateStr = toIsoDate(date);
  const day = apiData.days.find((d) => d.date === dateStr);
  if (!day) return false;

  const slot = day.slots[slotIndex];
  if (!slot) return false;

  // Filtrer les créneaux déjà passés aujourd'hui
  if (!isSlotInFuture(date, slot.start)) return false;

  return slot.availableCourts.length > 0;
}

/**
 * Renvoie la liste des terrains avec leur disponibilité pour un créneau donné.
 */
export function getCourtsForSlotFromApi(
  apiData: ApiResponse,
  date: Date,
  slotIndex: number,
  totalCourts: number
): { number: number; available: boolean }[] {
  const dateStr = toIsoDate(date);
  const day = apiData.days.find((d) => d.date === dateStr);
  const slot = day?.slots[slotIndex];

  const availableCourts = slot?.availableCourts ?? [];

  return Array.from({ length: totalCourts }, (_, i) => ({
    number: i + 1,
    available: availableCourts.includes(i + 1),
  }));
}

// ============================================================================
// Fonctions de fallback (si l'API est indisponible)
// ============================================================================

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

export function isDayAvailable(date: Date): boolean {
  const today = startOfDay(new Date());
  const target = startOfDay(date);
  if (target.getTime() < today.getTime()) return false;
  return target.getDate() % 2 === 0;
}

export function isSlotAvailable(date: Date, slotIndex: number): boolean {
  if (!isDayAvailable(date)) return false;
  const seed = date.getDate() + slotIndex;
  return seed % 2 === 0;
}

export function isCourtAvailable(
  date: Date,
  slotIndex: number,
  courtNumber: number
): boolean {
  if (!isSlotAvailable(date, slotIndex)) return false;
  const seed = date.getDate() + slotIndex + courtNumber;
  return seed % 2 === 0;
}

export function getCourtsForSlot(
  date: Date,
  slotIndex: number,
  totalCourts: number
): { number: number; available: boolean }[] {
  return Array.from({ length: totalCourts }, (_, i) => ({
    number: i + 1,
    available: isCourtAvailable(date, slotIndex, i + 1),
  }));
}
