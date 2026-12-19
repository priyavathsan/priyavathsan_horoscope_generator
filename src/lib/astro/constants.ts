import { DasaLordInfo, NakshatraInfo, PadhamMapping, PlanetInfo, PlanetKey, RasiInfo } from "./types";

export const PLANETS: Record<PlanetKey, PlanetInfo> = {
  SUN: { key: "SUN", en: "Sun (Surya)", ta: "சூரியன்", tamilAbbr: "சூ", englishAbbr: "Su", canRetrograde: false, color: "#C2410C" },
  MOON: { key: "MOON", en: "Moon (Chandra)", ta: "சந்திரன்", tamilAbbr: "ச", englishAbbr: "Mo", canRetrograde: false, color: "#1D4ED8" },
  MARS: { key: "MARS", en: "Mars (Sevvai)", ta: "செவ்வாய்", tamilAbbr: "செ", englishAbbr: "Ma", canRetrograde: true, color: "#B91C1C" },
  MERCURY: { key: "MERCURY", en: "Mercury (Budhan)", ta: "புதன்", tamilAbbr: "பு", englishAbbr: "Me", canRetrograde: true, color: "#15803D" },
  JUPITER: { key: "JUPITER", en: "Jupiter (Guru)", ta: "குரு", tamilAbbr: "கு", englishAbbr: "Ju", canRetrograde: true, color: "#B45309" },
  VENUS: { key: "VENUS", en: "Venus (Sukran)", ta: "சுக்கிரன்", tamilAbbr: "சு", englishAbbr: "Ve", canRetrograde: true, color: "#7E22CE" },
  SATURN: { key: "SATURN", en: "Saturn (Sani)", ta: "சனி", tamilAbbr: "சனி", englishAbbr: "Sa", canRetrograde: true, color: "#1E293B" },
  RAHU: { key: "RAHU", en: "Rahu", ta: "ராகு", tamilAbbr: "ரா", englishAbbr: "Ra", canRetrograde: false, color: "#4338CA" },
  KETU: { key: "KETU", en: "Ketu", ta: "கேது", tamilAbbr: "கே", englishAbbr: "Ke", canRetrograde: false, color: "#7C2D12" },
};

export const PLANET_ORDER: PlanetKey[] = [
  "SUN",
  "MOON",
  "MARS",
  "MERCURY",
  "JUPITER",
  "VENUS",
  "SATURN",
  "RAHU",
  "KETU",
];

/**
 * Standard South Indian fixed-Rasi 4x4 chart layout:
 * Row 0: Meenam (11) | Mesham (0)  | Rishabam (1) | Mithunam (2)
 * Row 1: Kumbam (10) |   [center]  |   [center]   | Kadagam (3)
 * Row 2: Makaram (9) |   [center]  |   [center]   | Simmam (4)
 * Row 3: Dhanusu (8) | Viruchigam(7)| Thulam (6)  | Kanni (5)
 */
export const RASIS: RasiInfo[] = [
  { index: 0, en: "Mesham", ta: "மேஷம்", sanskrit: "Aries", lord: "MARS", modality: "MOVABLE", element: "FIRE", gridRow: 0, gridCol: 1 },
  { index: 1, en: "Rishabam", ta: "ரிஷபம்", sanskrit: "Taurus", lord: "VENUS", modality: "FIXED", element: "EARTH", gridRow: 0, gridCol: 2 },
  { index: 2, en: "Mithunam", ta: "மிதுனம்", sanskrit: "Gemini", lord: "MERCURY", modality: "DUAL", element: "AIR", gridRow: 0, gridCol: 3 },
  { index: 3, en: "Kadagam", ta: "கடகம்", sanskrit: "Cancer", lord: "MOON", modality: "MOVABLE", element: "WATER", gridRow: 1, gridCol: 3 },
  { index: 4, en: "Simmam", ta: "சிம்மம்", sanskrit: "Leo", lord: "SUN", modality: "FIXED", element: "FIRE", gridRow: 2, gridCol: 3 },
  { index: 5, en: "Kanni", ta: "கன்னி", sanskrit: "Virgo", lord: "MERCURY", modality: "DUAL", element: "EARTH", gridRow: 3, gridCol: 3 },
  { index: 6, en: "Thulam", ta: "துலாம்", sanskrit: "Libra", lord: "VENUS", modality: "MOVABLE", element: "AIR", gridRow: 3, gridCol: 2 },
  { index: 7, en: "Viruchigam", ta: "விருச்சிகம்", sanskrit: "Scorpio", lord: "MARS", modality: "FIXED", element: "WATER", gridRow: 3, gridCol: 1 },
  { index: 8, en: "Dhanusu", ta: "தனுசு", sanskrit: "Sagittarius", lord: "JUPITER", modality: "DUAL", element: "FIRE", gridRow: 3, gridCol: 0 },
  { index: 9, en: "Makaram", ta: "மகரம்", sanskrit: "Capricorn", lord: "SATURN", modality: "MOVABLE", element: "EARTH", gridRow: 2, gridCol: 0 },
  { index: 10, en: "Kumbam", ta: "கும்பம்", sanskrit: "Aquarius", lord: "SATURN", modality: "FIXED", element: "AIR", gridRow: 1, gridCol: 0 },
  { index: 11, en: "Meenam", ta: "மீனம்", sanskrit: "Pisces", lord: "JUPITER", modality: "DUAL", element: "WATER", gridRow: 0, gridCol: 0 },
];

export const SOUTH_INDIAN_RASI_ORDER: number[] = [11, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export const VIMSHOTTARI_DASA_SEQUENCE: DasaLordInfo[] = [
  { planet: "KETU", en: "Ketu", ta: "கேது", years: 7, orderIndex: 0 },
  { planet: "VENUS", en: "Venus (Sukran)", ta: "சுக்கிரன்", years: 20, orderIndex: 1 },
  { planet: "SUN", en: "Sun (Surya)", ta: "சூரியன்", years: 6, orderIndex: 2 },
  { planet: "MOON", en: "Moon (Chandra)", ta: "சந்திரன்", years: 10, orderIndex: 3 },
  { planet: "MARS", en: "Mars (Sevvai)", ta: "செவ்வாய்", years: 7, orderIndex: 4 },
  { planet: "RAHU", en: "Rahu", ta: "ராகு", years: 18, orderIndex: 5 },
  { planet: "JUPITER", en: "Jupiter (Guru)", ta: "குரு", years: 16, orderIndex: 6 },
  { planet: "SATURN", en: "Saturn (Sani)", ta: "சனி", years: 19, orderIndex: 7 },
  { planet: "MERCURY", en: "Mercury (Budhan)", ta: "புதன்", years: 17, orderIndex: 8 },
];

export function getDasaLordInfo(planet: PlanetKey): DasaLordInfo {
  const found = VIMSHOTTARI_DASA_SEQUENCE.find((d) => d.planet === planet);
  if (!found) {
    throw new Error(`Invalid Vimshottari Dasa lord: ${planet}`);
  }
  return found;
}

const RAW_NAKSHATRAS: Array<{ en: string; ta: string; lord: PlanetKey }> = [
  { en: "Ashwini", ta: "அஸ்வினி", lord: "KETU" },
  { en: "Bharani", ta: "பரணி", lord: "VENUS" },
  { en: "Krittika", ta: "கார்த்திகை", lord: "SUN" },
  { en: "Rohini", ta: "ரோகிணி", lord: "MOON" },
  { en: "Mrigashira", ta: "மிருகசீரிஷம்", lord: "MARS" },
  { en: "Ardra", ta: "திருவாதிரை", lord: "RAHU" },
  { en: "Punarvasu", ta: "புனர்பூசம்", lord: "JUPITER" },
  { en: "Pushya", ta: "பூசம்", lord: "SATURN" },
  { en: "Ashlesha", ta: "ஆயில்யம்", lord: "MERCURY" },
  { en: "Magha", ta: "மகம்", lord: "KETU" },
  { en: "Purva Phalguni", ta: "பூரம்", lord: "VENUS" },
  { en: "Uttara Phalguni", ta: "உத்திரம்", lord: "SUN" },
  { en: "Hasta", ta: "ஹஸ்தம்", lord: "MOON" },
  { en: "Chitra", ta: "சித்திரை", lord: "MARS" },
  { en: "Swati", ta: "சுவாதி", lord: "RAHU" },
  { en: "Vishakha", ta: "விசாகம்", lord: "JUPITER" },
  { en: "Anuradha", ta: "அனுஷம்", lord: "SATURN" },
  { en: "Jyeshtha", ta: "கேட்டை", lord: "MERCURY" },
  { en: "Mula", ta: "மூலம்", lord: "KETU" },
  { en: "Purva Ashadha", ta: "பூராடம்", lord: "VENUS" },
  { en: "Uttara Ashadha", ta: "உத்திராடம்", lord: "SUN" },
  { en: "Shravana", ta: "திருவோணம்", lord: "MOON" },
  { en: "Dhanishta", ta: "அவிட்டம்", lord: "MARS" },
  { en: "Shatabhisha", ta: "சதயம்", lord: "RAHU" },
  { en: "Purva Bhadrapada", ta: "பூரட்டாதி", lord: "JUPITER" },
  { en: "Uttara Bhadrapada", ta: "உத்திரட்டாதி", lord: "SATURN" },
  { en: "Revati", ta: "ரேவதி", lord: "MERCURY" },
];

export const NAKSHATRA_SPAN_DEG = 360 / 27; // 13°20' = 13.3333333333°
export const PADHAM_SPAN_DEG = 360 / 108; // 3°20' = 3.3333333333°

export const NAKSHATRAS: NakshatraInfo[] = RAW_NAKSHATRAS.map((n, index) => ({
  index,
  en: n.en,
  ta: n.ta,
  lord: n.lord,
  startLongitude: index * NAKSHATRA_SPAN_DEG,
  endLongitude: (index + 1) * NAKSHATRA_SPAN_DEG,
}));

/**
 * Exact 108 Padham sequence mapping (Ashwini 1 -> Mesham/Mesham ... Revati 4 -> Meenam/Meenam).
 * Every 9 Padhams form 1 Rasi (30°), and Navamsas cycle 0..11 continuously across the 108 Padhams.
 */
export const PADHAM_SEQUENCE_108: PadhamMapping[] = Array.from({ length: 108 }, (_, g) => ({
  nakshatraIndex: Math.floor(g / 4),
  padham: ((g % 4) + 1) as 1 | 2 | 3 | 4,
  globalPadhamIndex: g,
  rasiIndex: Math.floor(g / 9),
  navamsaIndex: g % 12,
  startLongitude: g * PADHAM_SPAN_DEG,
  endLongitude: (g + 1) * PADHAM_SPAN_DEG,
}));

export function getPadhamMapping(nakshatraIndex: number, padham: 1 | 2 | 3 | 4): PadhamMapping {
  const globalIndex = nakshatraIndex * 4 + (padham - 1);
  const mapping = PADHAM_SEQUENCE_108[globalIndex];
  if (!mapping) {
    throw new Error(`Invalid Nakshatra (${nakshatraIndex}) or Padham (${padham})`);
  }
  return mapping;
}

export const TAMIL_WEEKDAYS: Array<{ en: string; ta: string }> = [
  { en: "Sunday", ta: "ஞாயிற்றுக்கிழமை" },
  { en: "Monday", ta: "திங்கட்கிழமை" },
  { en: "Tuesday", ta: "செவ்வாய்க்கிழமை" },
  { en: "Wednesday", ta: "புதன்கிழமை" },
  { en: "Thursday", ta: "வியாழக்கிழமை" },
  { en: "Friday", ta: "வெள்ளிக்கிழமை" },
  { en: "Saturday", ta: "சனிக்கிழமை" },
];

export const TAMIL_MONTHS: Array<{ rasiIndex: number; en: string; ta: string }> = [
  { rasiIndex: 0, en: "Chithirai", ta: "சித்திரை" },
  { rasiIndex: 1, en: "Vaikasi", ta: "வைகாசி" },
  { rasiIndex: 2, en: "Aani", ta: "ஆனி" },
  { rasiIndex: 3, en: "Aadi", ta: "ஆடி" },
  { rasiIndex: 4, en: "Aavani", ta: "ஆவணி" },
  { rasiIndex: 5, en: "Purattasi", ta: "புரட்டாசி" },
  { rasiIndex: 6, en: "Aippasi", ta: "ஐப்பசி" },
  { rasiIndex: 7, en: "Karthigai", ta: "கார்த்திகை" },
  { rasiIndex: 8, en: "Margazhi", ta: "மார்கழி" },
  { rasiIndex: 9, en: "Thai", ta: "தை" },
  { rasiIndex: 10, en: "Maasi", ta: "மாசி" },
  { rasiIndex: 11, en: "Panguni", ta: "பங்குனி" },
];

// 60 Tamil Samvatsara year names (1987-1988 = Prabhava, index 0)
export const TAMIL_YEARS_60: string[] = [
  "பிரபவ", "விபவ", "சுக்ல", "பிரமோதூத", "பிரஜோத்பத்தி",
  "ஆங்கீரஸ", "ஸ்ரீமுக", "பவ", "யுவ", "தாது",
  "ஈஸ்வர", "வெகுதான்ய", "பிரமாதி", "விக்ரம", "விஷு",
  "சித்ரபானு", "சுபானு", "தாரண", "பார்த்திப", "விய",
  "சர்வஜித்", "சர்வதாரி", "விரோதி", "விக்ருதி", "கர",
  "நந்தன", "விஜய", "ஜய", "மன்மத", "துர்முகி",
  "ஹேவிளம்பி", "விளம்பி", "விகாரி", "சார்வரி", "பிலவ",
  "சுபகிருது", "சோபகிருது", "குரோதி", "விசுவாவசு", "பராபவ",
  "பிலவங்க", "கீலக", "சௌமிய", "சாதாரண", "விரோதிகிருது",
  "பரிதாபி", "பிரமாதீச", "ஆனந்த", "ராட்சச", "நள",
  "பிங்கள", "காளயுக்தி", "சித்தார்த்தி", "ரௌத்ரி", "துன்மதி",
  "துந்துபி", "ருத்ரோத்காரி", "ரக்தாக்ஷி", "குரோதன", "அக்ஷய",
];

export interface CityPreset {
  name: string;
  state: string;
  country: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export const CITY_PRESETS: CityPreset[] = [
  { name: "Chennai", state: "Tamil Nadu", country: "India", latitude: 13.0827, longitude: 80.2707, timezone: "Asia/Kolkata" },
  { name: "Srirangam / Tiruchirappalli", state: "Tamil Nadu", country: "India", latitude: 10.8624, longitude: 78.6901, timezone: "Asia/Kolkata" },
  { name: "Kanchipuram", state: "Tamil Nadu", country: "India", latitude: 12.8342, longitude: 79.7036, timezone: "Asia/Kolkata" },
  { name: "Madurai", state: "Tamil Nadu", country: "India", latitude: 9.9252, longitude: 78.1198, timezone: "Asia/Kolkata" },
  { name: "Thanjavur", state: "Tamil Nadu", country: "India", latitude: 10.787, longitude: 79.1378, timezone: "Asia/Kolkata" },
  { name: "Kumbakonam", state: "Tamil Nadu", country: "India", latitude: 10.9602, longitude: 79.3845, timezone: "Asia/Kolkata" },
  { name: "Coimbatore", state: "Tamil Nadu", country: "India", latitude: 11.0168, longitude: 76.9558, timezone: "Asia/Kolkata" },
  { name: "Tirunelveli", state: "Tamil Nadu", country: "India", latitude: 8.7139, longitude: 77.7567, timezone: "Asia/Kolkata" },
  { name: "Salem", state: "Tamil Nadu", country: "India", latitude: 11.6643, longitude: 78.146, timezone: "Asia/Kolkata" },
  { name: "Erode", state: "Tamil Nadu", country: "India", latitude: 11.341, longitude: 77.7172, timezone: "Asia/Kolkata" },
  { name: "Vellore", state: "Tamil Nadu", country: "India", latitude: 12.9165, longitude: 79.1325, timezone: "Asia/Kolkata" },
  { name: "Tirupati", state: "Andhra Pradesh", country: "India", latitude: 13.6288, longitude: 79.4192, timezone: "Asia/Kolkata" },
  { name: "Sriperumbudur", state: "Tamil Nadu", country: "India", latitude: 12.9675, longitude: 79.9419, timezone: "Asia/Kolkata" },
  { name: "Puducherry", state: "Puducherry", country: "India", latitude: 11.9416, longitude: 79.8083, timezone: "Asia/Kolkata" },
  { name: "Mayiladuthurai", state: "Tamil Nadu", country: "India", latitude: 11.1018, longitude: 79.6524, timezone: "Asia/Kolkata" },
  { name: "Chidambaram", state: "Tamil Nadu", country: "India", latitude: 11.3994, longitude: 79.6935, timezone: "Asia/Kolkata" },
  { name: "Nagercoil", state: "Tamil Nadu", country: "India", latitude: 8.1833, longitude: 77.4119, timezone: "Asia/Kolkata" },
  { name: "Rameswaram", state: "Tamil Nadu", country: "India", latitude: 9.2876, longitude: 79.3129, timezone: "Asia/Kolkata" },
  { name: "Bengaluru", state: "Karnataka", country: "India", latitude: 12.9716, longitude: 77.5946, timezone: "Asia/Kolkata" },
  { name: "Mysuru", state: "Karnataka", country: "India", latitude: 12.2958, longitude: 76.6394, timezone: "Asia/Kolkata" },
  { name: "Melkote", state: "Karnataka", country: "India", latitude: 12.6584, longitude: 76.6476, timezone: "Asia/Kolkata" },
  { name: "Hyderabad", state: "Telangana", country: "India", latitude: 17.385, longitude: 78.4867, timezone: "Asia/Kolkata" },
  { name: "Vijayawada", state: "Andhra Pradesh", country: "India", latitude: 16.5062, longitude: 80.648, timezone: "Asia/Kolkata" },
  { name: "Kochi", state: "Kerala", country: "India", latitude: 9.9312, longitude: 76.2673, timezone: "Asia/Kolkata" },
  { name: "Thiruvananthapuram", state: "Kerala", country: "India", latitude: 8.5241, longitude: 76.9366, timezone: "Asia/Kolkata" },
  { name: "Mumbai", state: "Maharashtra", country: "India", latitude: 19.076, longitude: 72.8777, timezone: "Asia/Kolkata" },
  { name: "Pune", state: "Maharashtra", country: "India", latitude: 18.5204, longitude: 73.8567, timezone: "Asia/Kolkata" },
  { name: "New Delhi", state: "Delhi", country: "India", latitude: 28.6139, longitude: 77.209, timezone: "Asia/Kolkata" },
  { name: "Kolkata", state: "West Bengal", country: "India", latitude: 22.5726, longitude: 88.3639, timezone: "Asia/Kolkata" },
  { name: "Varanasi", state: "Uttar Pradesh", country: "India", latitude: 25.3176, longitude: 82.9739, timezone: "Asia/Kolkata" },
  { name: "Ahmedabad", state: "Gujarat", country: "India", latitude: 23.0225, longitude: 72.5714, timezone: "Asia/Kolkata" },
  { name: "Jaipur", state: "Rajasthan", country: "India", latitude: 26.9124, longitude: 75.7873, timezone: "Asia/Kolkata" },
  { name: "Singapore", state: "Singapore", country: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore" },
  { name: "Kuala Lumpur", state: "Federal Territory", country: "Malaysia", latitude: 3.139, longitude: 101.6869, timezone: "Asia/Kuala_Lumpur" },
  { name: "Colombo", state: "Western", country: "Sri Lanka", latitude: 6.9271, longitude: 79.8612, timezone: "Asia/Colombo" },
  { name: "Dubai", state: "Dubai", country: "UAE", latitude: 25.2048, longitude: 55.2708, timezone: "Asia/Dubai" },
  { name: "London", state: "England", country: "UK", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
  { name: "New York", state: "NY", country: "USA", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
  { name: "San Francisco", state: "CA", country: "USA", latitude: 37.7749, longitude: -122.4194, timezone: "America/Los_Angeles" },
  { name: "Toronto", state: "Ontario", country: "Canada", latitude: 43.6532, longitude: -79.3832, timezone: "America/Toronto" },
  { name: "Sydney", state: "NSW", country: "Australia", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
];

export const COMMON_TIMEZONES: string[] = [
  "Asia/Kolkata",
  "Asia/Colombo",
  "Asia/Singapore",
  "Asia/Kuala_Lumpur",
  "Asia/Dubai",
  "Europe/London",
  "Europe/Berlin",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "America/Toronto",
  "Australia/Sydney",
  "Pacific/Auckland",
  "UTC",
];

export const DEFAULT_AYANAMSA_INFO: Record<string, { labelEn: string; labelTa: string; description: string }> = {
  LAHIRI: {
    labelEn: "Lahiri (Chitrapaksha)",
    labelTa: "லாஹிரி (சித்ரபக்ஷம்)",
    description: "Official Indian Astronomical Ephemeris standard (default).",
  },
  RAMAN: {
    labelEn: "B.V. Raman",
    labelTa: "பி.வி. ராமன்",
    description: "Raman Ayanamsa traditionally used in Southern India.",
  },
  KP: {
    labelEn: "Krishnamurti (KP)",
    labelTa: "கிருஷ்ணமூர்த்தி (கே.பி)",
    description: "KP Ayanamsa (Chitrapaksha offset -0°05'50\").",
  },
  CUSTOM: {
    labelEn: "Custom Ayanamsa",
    labelTa: "தனிப்பயன் அயனாம்சம்",
    description: "Specify an exact custom Ayanamsa in decimal degrees.",
  },
};
