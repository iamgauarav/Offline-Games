import type { LanguageCode } from './types';

export const LANGUAGES: { code: LanguageCode; label: string }[] = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'hi', label: 'हिन्दी' },
];

type StringKey =
  | 'nav_home'
  | 'nav_games'
  | 'nav_achievements'
  | 'nav_profile'
  | 'nav_settings'
  | 'play_now'
  | 'welcome_back'
  | 'tagline'
  | 'daily_reward'
  | 'claim_reward'
  | 'claimed'
  | 'featured_game'
  | 'all_games'
  | 'continue_match'
  | 'recent_matches'
  | 'daily_challenges'
  | 'settings_title'
  | 'appearance'
  | 'light_mode'
  | 'dark_mode'
  | 'audio_haptics'
  | 'sound_effects'
  | 'background_music'
  | 'vibration'
  | 'language'
  | 'privacy_title'
  | 'reset_data';

const DICT: Record<LanguageCode, Record<StringKey, string>> = {
  en: {
    nav_home: 'Home',
    nav_games: 'Games',
    nav_achievements: 'Rewards',
    nav_profile: 'Profile',
    nav_settings: 'Settings',
    play_now: 'Play Now',
    welcome_back: 'Welcome back',
    tagline: 'Four handcrafted tabletop games, ready anywhere offline.',
    daily_reward: 'Daily Reward',
    claim_reward: 'Claim Reward',
    claimed: 'Claimed',
    featured_game: 'Featured Table',
    all_games: 'All Games',
    continue_match: 'Continue Match',
    recent_matches: 'Recently Played',
    daily_challenges: 'Daily Challenges',
    settings_title: 'Settings',
    appearance: 'Appearance',
    light_mode: 'Light',
    dark_mode: 'Dark',
    audio_haptics: 'Audio & Haptics',
    sound_effects: 'Sound Effects',
    background_music: 'Background Music',
    vibration: 'Vibration',
    language: 'Language',
    privacy_title: 'Privacy & Offline Storage',
    reset_data: 'Reset Local Data',
  },
  es: {
    nav_home: 'Inicio',
    nav_games: 'Juegos',
    nav_achievements: 'Premios',
    nav_profile: 'Perfil',
    nav_settings: 'Ajustes',
    play_now: 'Jugar',
    welcome_back: 'Hola de nuevo',
    tagline: 'Cuatro juegos de mesa artesanales, sin conexión.',
    daily_reward: 'Recompensa Diaria',
    claim_reward: 'Reclamar',
    claimed: 'Reclamado',
    featured_game: 'Mesa Destacada',
    all_games: 'Todos los Juegos',
    continue_match: 'Continuar Partida',
    recent_matches: 'Jugados Recientemente',
    daily_challenges: 'Retos Diarios',
    settings_title: 'Ajustes',
    appearance: 'Apariencia',
    light_mode: 'Claro',
    dark_mode: 'Oscuro',
    audio_haptics: 'Audio y Vibración',
    sound_effects: 'Efectos de Sonido',
    background_music: 'Música de Fondo',
    vibration: 'Vibración',
    language: 'Idioma',
    privacy_title: 'Privacidad y Datos Locales',
    reset_data: 'Restablecer Datos',
  },
  fr: {
    nav_home: 'Accueil',
    nav_games: 'Jeux',
    nav_achievements: 'Succès',
    nav_profile: 'Profil',
    nav_settings: 'Réglages',
    play_now: 'Jouer',
    welcome_back: 'Bon retour',
    tagline: 'Quatre jeux de société hors ligne, prêts partout.',
    daily_reward: 'Récompense du Jour',
    claim_reward: 'Récupérer',
    claimed: 'Récupéré',
    featured_game: 'Table en Vedette',
    all_games: 'Tous les Jeux',
    continue_match: 'Reprendre la Partie',
    recent_matches: 'Joués Récemment',
    daily_challenges: 'Défis du Jour',
    settings_title: 'Réglages',
    appearance: 'Apparence',
    light_mode: 'Clair',
    dark_mode: 'Sombre',
    audio_haptics: 'Audio et Haptique',
    sound_effects: 'Effets Sonores',
    background_music: 'Musique de Fond',
    vibration: 'Vibration',
    language: 'Langue',
    privacy_title: 'Confidentialité et Stockage Local',
    reset_data: 'Réinitialiser les Données',
  },
  hi: {
    nav_home: 'होम',
    nav_games: 'गेम्स',
    nav_achievements: 'इनाम',
    nav_profile: 'प्रोफ़ाइल',
    nav_settings: 'सेटिंग्स',
    play_now: 'खेलें',
    welcome_back: 'वापसी पर स्वागत',
    tagline: 'चार ऑफ़लाइन बोर्ड गेम, कहीं भी बिना इंटरनेट खेलें।',
    daily_reward: 'दैनिक इनाम',
    claim_reward: 'इनाम लें',
    claimed: 'लिया गया',
    featured_game: 'प्रमुख खेल',
    all_games: 'सभी गेम्स',
    continue_match: 'मैच जारी रखें',
    recent_matches: 'हाल ही में खेले गए',
    daily_challenges: 'दैनिक चुनौतियाँ',
    settings_title: 'सेटिंग्स',
    appearance: 'थीम',
    light_mode: 'लाइट',
    dark_mode: 'डार्क',
    audio_haptics: 'ऑडियो और वाइब्रेशन',
    sound_effects: 'साउंड इफ़ेक्ट',
    background_music: 'बैकग्राउंड म्यूज़िक',
    vibration: 'वाइब्रेशन',
    language: 'भाषा',
    privacy_title: 'गोपनीयता और ऑफ़लाइन डेटा',
    reset_data: 'लोकल डेटा रीसेट करें',
  },
};

export function t(lang: LanguageCode, key: StringKey): string {
  return DICT[lang]?.[key] ?? DICT.en[key];
}
