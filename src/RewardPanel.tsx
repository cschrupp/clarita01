import {rewardTitle,rewardTheme,type Chapter,type RewardStep} from './game/puzzles';
export default function RewardPanel({chapter,step,onContinue,replay=false}:{chapter:Chapter;step:RewardStep;onContinue:()=>void;replay?:boolean}){
 return <section className="reward-panel" aria-label="Chapter reward"><div className="reward-star">✦</div><small>{replay?'TRAVEL JOURNAL':'CHAPTER COMPLETE'} · {rewardTitle(chapter).toUpperCase()}</small>
 {step==='poem'?<><h3>Where I'm From</h3><p className="reward-theme">{rewardTheme(chapter)}</p><div className="poem-placeholder">Clarita's original poem excerpt will appear here after family approval.</div><button className="gold" onClick={onContinue}>Continue to family memories →</button></>:<><h3>A little piece of home</h3><div className="memory-placeholder">▧<p>Family photographs and videos will be added in the private personalization build.</p></div><button className="gold" onClick={onContinue}>{replay?'Return to journal':'Continue by canoe →'}</button></>}
 </section>;
}
