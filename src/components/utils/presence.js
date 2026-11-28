// Skupna pravila prisotnosti uporabnikov.
//
// last_activity se posodablja samo, dokler uporabnik dejansko nekaj počne
// (miška, tipkovnica, dotik, drsenje). Zato starost last_activity pove,
// koliko časa je uporabnik neaktiven.

// Po toliko časa brez aktivnosti je uporabnik "odsoten" (rumena pika).
export const IDLE_AFTER_MS = 2 * 60 * 1000;
// Po toliko časa brez aktivnosti uporabnika samodejno odjavimo.
export const AUTO_LOGOUT_MS = 30 * 60 * 1000;
// Opozorilo pred samodejno odjavo (1 minuto prej).
export const LOGOUT_WARNING_MS = AUTO_LOGOUT_MS - 60 * 1000;

function activityAge(profile) {
  if (!profile?.last_activity) return Infinity;
  const last = new Date(profile.last_activity).getTime();
  if (Number.isNaN(last)) return Infinity;
  return Date.now() - last;
}

// Uporabnik je prisoten (prijavljen), dokler ga ne odjavimo zaradi neaktivnosti.
export function isProfilePresent(profile) {
  if (!profile?.is_online) return false;
  return activityAge(profile) < AUTO_LOGOUT_MS;
}

// Prisoten, a že nekaj minut neaktiven.
export function isProfileIdle(profile) {
  return isProfilePresent(profile) && activityAge(profile) >= IDLE_AFTER_MS;
}

export function getActivityAge(profile) {
  return activityAge(profile);
}

// CSS razred za piko stanja: zelena = aktiven, rumena = neaktiven, siva = ni prijavljen.
export function presenceDotClass(online, idle) {
  if (!online) return "k-dot k-off";
  return idle ? "k-dot k-away" : "k-dot";
}
