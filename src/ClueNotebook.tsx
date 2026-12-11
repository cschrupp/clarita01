import {CLUES,CLUE_FOR,CLUE_LOCATION,type ClueId,type CluePuzzle} from './game/clues';
export default function ClueNotebook({ids,kind}:{ids:ClueId[];kind?:CluePuzzle}){
 const selected=kind?CLUE_FOR[kind].filter(id=>ids.includes(id)):ids;
 return <details className="clue-notebook" open={kind?true:undefined}><summary>Discovery notebook · {selected.length}{kind?' / '+CLUE_FOR[kind].length:''}</summary>{selected.length===0?<p>No observations yet. Listen to people and inspect landmarks.</p>:selected.map(id=><article key={id}><strong>{CLUES[id].title}</strong><small>{CLUES[id].source}</small><p>{CLUES[id].text}</p></article>)}{kind&&selected.length<CLUE_FOR[kind].length&&<p>{CLUE_LOCATION[kind]} Close the puzzle and return without losing choices.</p>}</details>;
}
