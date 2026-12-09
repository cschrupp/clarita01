export type Recording='andean'|'taquirari';
export type Track='title'|'jungle'|'water'|'home';
export const RECORDINGS={
 andean:{title:'Flute of the Andean Wind',artist:'Otomusu',source:'https://www.otomusu.com/en/music/%E3%82%A2%E3%83%B3%E3%83%87%E3%82%B9%E3%81%AE%E9%A2%A8%E3%81%AE%E7%AC%9B/',file:'andean-wind.mp3',clearance:'Game-use license; do not redistribute as an asset'},
 taquirari:{title:'Los Siripi — Taquirari',artist:'Los Siripi / Manuel Soruco collection',source:'https://manuelsoruco.bandcamp.com/track/taquirari',file:'los-siripi-taquirari.mp3',clearance:'All rights reserved; distribution permission pending'}
} as const;
export const recordingFor=(track:Track):Recording=>track==='jungle'?'taquirari':'andean';
