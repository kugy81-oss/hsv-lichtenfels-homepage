export interface Training {
  id: string;
  datum: string;
  uhrzeit: string;
  ende?: string;
  sportart: 'THS' | 'RO' | 'Alle' | 'Sonstiges';
  trainer: string;
  ort: string;
  thema: string;
  status: 'Geplant' | 'Abgesagt';
  anmeldungen?: number;
}

export interface Turnier {
  id: string;
  datum: string;
  datumBis?: string;
  meldeschluss?: string;
  verein: string;
  name: string;
  richter: string;
  sportart: 'THS' | 'RO';
  abgesagt?: boolean;
  istHeimturnier?: boolean;
  anmeldungen?: number;
}

export interface SeminarEvent {
  seminarId: string;
  thema: string;
  datum: string;
  maxTeilnehmer: number;
  beschreibung?: string;
  anmeldungen?: number;
}

export interface Aushang {
  id: string;
  titel: string;
  text: string;
  typ: 'info' | 'warnung' | 'platz';
  aktiv: boolean;
  aufHomepage?: boolean;
  erstelltAm: string;
}
