import { useEffect, useState } from 'react';
import { VereinHomepageView } from './components/VereinHomepageView';
import type { Aushang, SeminarEvent, Training, Turnier } from './types';

// Nach der Strato-Domain-Umstellung (Option B) hier auf https://app.hsv-lichtenfels.de/... ändern
const APP_URL = 'https://kugy81-oss.github.io/hundesport-manager/';
const GUEST_URL = 'https://kugy81-oss.github.io/hundesport-manager/gast/';
const API_URL =
  'https://script.google.com/macros/s/AKfycbzjPhAIFtsUBCYk-sNbD-WUmBBRnIAvLZfWYxgN_3dmuuPbBIodcp_GIJtOIhqiMIoh/exec';

function normalizeDate(val: unknown): string {
  const s = String(val || '').trim();
  const iso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  const de = s.match(/^(\d{1,2})\.(\d{1,2})\.(\d{4})/);
  if (de) return `${de[3]}-${de[2].padStart(2, '0')}-${de[1].padStart(2, '0')}`;
  return s;
}

export default function App() {
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [turniere, setTurniere] = useState<Turnier[]>([]);
  const [seminare, setSeminare] = useState<SeminarEvent[]>([]);
  const [aushaenge, setAushaenge] = useState<Aushang[]>([]);
  const [thsAktiv, setThsAktiv] = useState(true);
  const [roAktiv, setRoAktiv] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const resp = await fetch(`${API_URL}?action=bootstrap`);
        const json = await resp.json();
        if (!json?.ok || !json?.data) return;
        const d = json.data;

        setTrainings(
          (d.trainings || []).map((r: Record<string, string>, idx: number) => ({
            id: r.ID || `TR-${idx}`,
            datum: normalizeDate(r.Datum),
            uhrzeit: r.Uhrzeit || '',
            ende: r.Ende || '',
            sportart: (['THS', 'RO', 'Alle', 'Sonstiges'].includes(r.Sportart)
              ? r.Sportart
              : 'Alle') as Training['sportart'],
            trainer: r.Trainer || '',
            ort: r.Ort || 'Vereinsgelände Schönsreuth',
            thema: r.Thema || 'Training',
            status: String(r.Status || 'Geplant').toLowerCase() === 'abgesagt' ? 'Abgesagt' : 'Geplant',
          }))
        );

        const mapTurnier = (sportart: 'THS' | 'RO') => (r: Record<string, string>, idx: number): Turnier => ({
          id: r.ID || `${sportart}-${idx}`,
          datum: normalizeDate(r.Datum),
          datumBis: normalizeDate(r['Datum bis:'] || r.DatumBis),
          meldeschluss: normalizeDate(r.Meldeschluss),
          verein: r.Verein || r.Veranstalter || 'HSV Lichtenfels e.V.',
          name: r.Name || r.Turniername || r.Verein || `${sportart}-Turnier`,
          richter: r.Richter || '',
          sportart,
          abgesagt: String(r.Abgesagt || '').toLowerCase() === 'ja',
          istHeimturnier: String(r.Heimturnier || r.Eigenes || '').toLowerCase() === 'ja',
        });

        setTurniere([
          ...(d.turniereTHS || []).map(mapTurnier('THS')),
          ...(d.turniereRO || []).map(mapTurnier('RO')),
        ]);

        setSeminare(
          (d.seminare || []).map((r: Record<string, string>, idx: number) => ({
            seminarId: r.seminar_id || `SEM-${idx}`,
            thema: r.thema || '',
            datum: normalizeDate(r.datum),
            maxTeilnehmer: Number(r.max_teilnehmer) || 12,
            beschreibung: r.beschreibung || '',
          }))
        );

        setAushaenge(
          (d.aushaenge || []).map((r: Record<string, string>, idx: number) => ({
            id: r.ID || `AUS-${idx}`,
            titel: r.Titel || '',
            text: r.Text || '',
            typ: (r.Typ === 'warnung' || r.Typ === 'platz' ? r.Typ : 'info') as Aushang['typ'],
            aktiv: String(r.Aktiv || 'Ja').toLowerCase() !== 'nein',
            aufHomepage: String(r.AufHomepage || '').toLowerCase() === 'ja',
            erstelltAm: r.ErstelltAm || '',
          }))
        );
        if (d.meldeConfig) {
          setThsAktiv(d.meldeConfig.thsAktiv !== false);
          setRoAktiv(d.meldeConfig.roAktiv !== false);
        }
      } catch {
        // Offline / API nicht erreichbar: statische Inhalte bleiben sichtbar
      }
    })();
  }, []);

  const handleSubmitKontakt = async (input: {
    name: string;
    email: string;
    telefon?: string;
    thema: string;
    nachricht: string;
    website?: string;
  }) => {
    const resp = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'submitKontaktAnfrage',
        payload: input,
      }),
    });
    const json = await resp.json();
    if (!json.ok) {
      throw new Error(json.error || 'Anfrage konnte nicht gesendet werden.');
    }
  };

  return (
    <VereinHomepageView
      trainings={trainings}
      turniere={turniere}
      seminare={seminare}
      aushaenge={aushaenge}
      thsAnmeldungAktiv={thsAktiv}
      roAnmeldungAktiv={roAktiv}
      onSubmitKontakt={handleSubmitKontakt}
      onOpenGuestPortal={() => {
        window.location.href = GUEST_URL;
      }}
      onOpenMemberApp={() => {
        window.location.href = APP_URL;
      }}
    />
  );
}
