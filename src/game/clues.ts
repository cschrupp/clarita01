export const CLUES={
 parkMap:{title:'A day at Beto Carrero',text:'The castle plaza leads to the Ferris wheel and the pirate crossing. Beyond the crossing, look for the turtle exhibit and the beach.',source:'Castle sign / wheel panorama'},
 turtleCare:{title:'A safer beach',text:'Sea turtle hatchlings need a dark, unobstructed route toward the ocean. Keep artificial light away from the beach and never handle hatchlings.',source:'Projeto Tamar-inspired educational display'},
 oceanRoute:{title:'The ocean current',text:'The current follows the lower opening in the first reef, then curves up through the northern opening of the second reef toward the cove.',source:'Sea turtle and luminous current'},
 flower:{title:'Golden flower',text:'Its three petals show medium, long and short vine lengths, from left to right.',source:'Sun Temple'},
 current:{title:'Old watercourse',text:'The carved channel leads east, then south, toward the lower channel.',source:'Restored water plants'},
 echoes:{title:'River echo',text:'Three shell carvings show a high, low and middle wave, from left to right.',source:'Echo stone'},
 plants:{title:'Seed labels',text:'The sunflower label shows the sun, the fern a shady tree, and the water lily a pond.',source:'Gardener'},
 recipes:{title:'Recipe scraps',text:'Salteñas: pastry dough, potato and peas. Patasca: mote and pork broth. Selected ingredients, not complete recipes.',source:'Village cook'},
 elder:{title:'Elder',text:'“I would love a quiet corner, away from the kitchen.”',source:'Courtyard guest'},
 child:{title:'Child',text:'“May I sit beside the elder? I love listening to stories.”',source:'Courtyard guest'},
 cookSeat:{title:'Cook',text:'“I should sit near the kitchen, so I can bring more food.”',source:'Village cook'},
 traveler:{title:'Traveler',text:'“I’m new here. Is there a seat where someone can welcome me?”',source:'Courtyard guest'}
} as const;
export type ClueId=keyof typeof CLUES;
export type CluePuzzle='bridge'|'flow'|'harmony'|'planting'|'kitchen'|'table'|'beachLights';
export const CLUE_FOR:Record<CluePuzzle,ClueId[]>={beachLights:['turtleCare'],bridge:['flower'],flow:['current'],harmony:['echoes'],planting:['plants'],kitchen:['recipes'],table:['elder','child','cookSeat','traveler']};
export const CLUE_LOCATION:Record<CluePuzzle,string>={beachLights:'Visit the turtle education exhibit before heading to the beach.',bridge:'Return to the awakened flower at the Sun Temple.',flow:'Inspect the restored water plants.',harmony:'Inspect the echo stone beyond the reopened passage.',planting:'Ask the gardener about the seed labels.',kitchen:'Talk to the village cook.',table:'Talk to the elder, child, traveler and cook in the courtyard.'};
export const remember=(ids:ClueId[],...more:ClueId[]):ClueId[]=>[...new Set([...ids,...more])];
export const missingClues=(ids:ClueId[],kind:CluePuzzle)=>CLUE_FOR[kind].filter(id=>!ids.includes(id));
