// Neljä ikkunaa, neljä kappaletta. Ikkuna on askelsoitin: yksi kierros on yksi tahti, ja jokainen värillinen ruutu on yksi nuotti.

export interface Note { step: number; midi: number }
export type Pane = 'lens' | 'round' | 'arch' | 'kite';
export interface Rose {
  id: string; fi: string; en: string;
  steps: number;        // askelia kierroksella
  step: number;         // askeleen kesto sekunteina
  beat: number;         // joka monennella askeleella kuuluu isku
  rings: Note[][];      // sisimmästä uloimpaan: basso, sävelmä, kello
  chords: number[][];   // taustasoinnut, jaetaan tasan kierrokselle
  panes: [Pane, Pane, Pane];
  glass: [string, string, string];
}

const notes = (s: string): Note[] => s.split(' ').map((p) => { const [step, midi] = p.split(':').map(Number); return { step, midi }; });

export const ROSES: Rose[] = [
  { id: 'vesica', fi: 'Vesica piscis', en: 'Vesica piscis', steps: 8, step: 0.36, beat: 2, panes: ['lens', 'lens', 'lens'], glass: ['#f0a321', '#c5243f', '#2f63d6'],
    rings: [notes('0:38 2:45 4:43 6:45'), notes('0:62 3:65 6:69'), notes('1:74 4:72 5:77 7:69')], chords: [[50, 57, 65], [48, 55, 64]] },
  { id: 'seed', fi: 'Elämän siemen', en: 'Seed of life', steps: 12, step: 0.29, beat: 3, panes: ['lens', 'round', 'round'], glass: ['#2c9a62', '#efb02e', '#2a55c9'],
    rings: [notes('0:36 3:43 6:45 9:41'), notes('0:64 2:67 3:69 6:72 8:69 9:67'), notes('1:76 4:79 5:81 7:84 10:79')], chords: [[48, 55, 64], [45, 52, 60]] },
  { id: 'flower', fi: 'Elämän kukka', en: 'Flower of life', steps: 16, step: 0.3, beat: 4, panes: ['round', 'lens', 'arch'], glass: ['#c42a50', '#1f93a8', '#f3b234'],
    rings: [notes('0:40 3:40 6:47 8:43 11:43 14:50'), notes('0:64 2:67 4:71 7:69 10:67 12:64 15:62'), notes('1:79 3:83 5:81 9:79 11:76 13:79')], chords: [[52, 59, 67], [55, 59, 62]] },
  { id: 'metatron', fi: 'Metatronin kuutio', en: 'Metatron’s cube', steps: 16, step: 0.26, beat: 4, panes: ['kite', 'kite', 'arch'], glass: ['#2450d8', '#e8582c', '#f2d58a'],
    rings: [notes('0:45 2:45 5:52 8:41 10:41 13:48'), notes('0:69 3:72 6:76 8:77 9:76 11:72 14:71'), notes('2:81 4:84 7:83 10:88 12:84 15:79')], chords: [[57, 60, 64], [53, 57, 60]] },
];

export const hz = (midi: number): number => 432 * 2 ** ((midi - 69) / 12); // viritys 432 Hz, kuten ensimmäisessä Glow’ssa
export const lap = (r: Rose): number => r.steps * r.step;
export const total = (r: Rose): number => r.rings.reduce((n, ring) => n + ring.length, 0);
