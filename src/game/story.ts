import type {State} from './engine';
export const PROLOGUE='A folded page rests beside a little green pencil. The river has carried away its colors, leaving only the outline of a familiar house. Somewhere downstream, a room full of memories is waiting. Clarita follows the sound of birds into the forest. If she can help the places along the river remember their colors, perhaps they will help her find her way home.';
export function storyBeat(s:State):{title:string;purpose:string;hint:string}{
 if(s.scene==='chapter')return {title:'The forest remembers',purpose:'The animals have their voices again and the living bridge joins the forest to the river.',hint:'A page of the journey has returned. Read it before leaving.'};
 if(s.scene==='waterReward')return {title:'The river remembers',purpose:'Clear water flows through the cavern again, carrying the echoes of its inhabitants downstream.',hint:'Take a moment to remember this place.'};
 if(s.scene==='rainReward')return {title:'The scent of home',purpose:'The garden is alive again. Its wet earth brings a familiar feeling back to Clarita.',hint:'Read the next page of the journey.'};
 if(s.scene==='festivalReward')return {title:'A place at the table',purpose:'The village is full of warmth, laughter and familiar food. Home is also the people who welcome us.',hint:'Read the next page of the journey.'};
 if(s.scene==='coastReward')return {title:'Together on the Brazilian shore',purpose:'The castle and ocean bring back the joy of traveling together with family.',hint:'Read the fifth page of the journey.'};
 if(s.scene==='grandmaReward')return {title:'The pages belong together',purpose:'The room full of pictures has brought all the memories together.',hint:'Read your poem, enjoy the family memories, and turn the final page.'};
 if(s.scene==='complete')return {title:'You are home',purpose:'The forest, garden, village, and ocean were all pieces of the same story: the people and places that made you who you are.',hint:'Your journal is here whenever you want to revisit the memories.'};
 if(s.scene==='grandma')return {title:'A familiar house',purpose:'There is no hurry now. The rooms and the objects within them carry the warmth of family and the places you have visited.',hint:s.grandma.seen.includes('pictures')?'When you feel ready, open the book of memories on the table.':'Explore the rooms and visit the wall of family photographs.'};
 if(s.scene==='river'&&s.journal.includes('coast'))return {title:'The last bend',purpose:'The river is quiet now, and a familiar coconut tree stands beside a welcoming house.',hint:'Paddle to Grandma’s dock.'};
 if(s.scene==='coast'){
 if(!s.coast.bridgeReady)return {title:'Bem-vinda ao Brasil!',purpose:'Colorful towers and a familiar park recall a joyful trip. The pirate crossing leads toward the sea.',hint:'Visit the castle sign, enjoy the Ferris wheel if you like, and inspect the missing planks at the crossing.'};
 if(!s.coast.beachReady)return {title:'A beach for the little turtles',purpose:'The conservation display explains how to keep a beach safe for hatchlings. Let the small turtles find the ocean themselves.',hint:'Visit the Casa do Projeto Tamar-inspired display, then the beach lanterns.'};
 return {title:'The Atlantic calls',purpose:'The beach is clear and dark. The little turtles have reached the water.',hint:'Follow the shore to the dive point.'};
 }
 if(s.scene==='ocean')return {title:'Follow the ocean current',purpose:'A sea turtle and the flowing water reveal the safe route through the reefs.',hint:s.coast.turtleSeen?'Follow the current north through the second reef to the sheltered cove.':'Follow the current through the lower opening to observe the sea turtle from a distance.'};
 if(s.scene==='river'&&s.journal.includes('festival'))return {title:'Toward Brazil',purpose:'The river widens, carrying memories of family trips to the Brazilian coast.',hint:'Paddle east to the coastal dock.'};
 if(s.scene==='rain'){
 if(!s.later.irrigated)return {title:'A garden waiting for rain',purpose:'The rain has returned, but the garden cannot hold its water. Help the gardener reconnect the old channels.',hint:'Speak to the gardener and turn the channels at the cistern.'};
 if(!s.later.planted)return {title:'Every seed needs a home',purpose:'Water reaches both beds. Find the right conditions for each seed, then watch the garden come alive.',hint:'Ask the gardener about seed labels, then visit the planting beds.'};
 return {title:'The smell of earth after rain',purpose:'Green leaves, flowers and a little frog bring the garden back to life.',hint:'Follow the garden path to the river dock.'};
 }
 if(s.scene==='festival'){
 if(!s.later.cooked)return {title:'Familiar flavors',purpose:'The cook wants to welcome friends and family. Help restore the recipes that make the kitchen smell like home.',hint:'Speak with the cook, then visit the kitchen.'};
 if(!s.later.tableReady)return {title:'Room for everyone',purpose:'Food is ready, but a gathering is about people. Arrange a welcoming table for the guests.',hint:'Talk with the elder, child and traveler, then visit the courtyard table.'};
 return {title:'Together again',purpose:'The courtyard is full of warmth. The meal has become a memory of kindness.',hint:'Visit the lantern arch to continue.'};
 }
 if(s.scene==='river'&&s.journal.includes('rain'))return {title:'The village ahead',purpose:'The rain garden has shared its colors. From farther downstream comes the smell of cooking and the sound of a gathering.',hint:'Paddle east to the festival dock.'};
 if(s.scene==='river')return s.journal.includes('water')?{title:'Toward the rain',purpose:'The restored current carries Clarita toward the next memory.',hint:'Follow the river east to the Rain Garden dock.'}:{title:'A river that has lost its song',purpose:'The bird showed Clarita the way; the river is strangely quiet below the surface.',hint:'Paddle toward the Emerald Waters dock to investigate.'};
 if(s.scene==='water'){
  if(!s.puzzles.discovery)return {title:'A lost little fish',purpose:'A fish searches for its friends. The water plants have faded, and the old current no longer leads home.',hint:'Look for the golden fish near the entrance.'};
  if(!s.hasBlue)return {title:'The color of water',purpose:'The fish remembers the blue pencil near the ceiling rocks. It may bring the plants back to life.',hint:'Swim below the rocks toward the blue pencil.'};
  if(!s.reefRestored)return {title:'A shelter for the fish',purpose:'Restore the plants so the small fish have somewhere safe to live again.',hint:'Use the blue pencil near the faded plants.'};
  if(!s.puzzles.flowSolved)return {title:'Let the river breathe',purpose:'The plants have returned, but their water is still trapped. Redirect the sluices to let the current carry life east.',hint:'Find the two sluices in the lower cavern.'};
  if(!s.puzzles.harmonySolved)return {title:'The river finds its voice',purpose:'The current has reached the shells. Tune them together to call the fish back to their home.',hint:'Inspect the echo stone beyond the opened passage, then swim to the resonant shells.'};
  return {title:'Home is calling',purpose:'The three pearls hold the light, movement and voice of the river. Their glow reveals the way onward.',hint:'Follow their light to the river arch.'};
 }
 if(!s.gate)return {title:'A forest that has forgotten its song',purpose:'The bird remembers a melody from the forest before its colors faded. Answer it so it knows it is not alone.',hint:'Find the singing bird and listen to its call.'};
 if(!s.hasPencil)return {title:'The color of home',purpose:'The bird remembers a green pencil on the path near the little house. It can restore the forest.',hint:'Explore the path east of the bird.'};
 if(!s.restored)return {title:'Help the forest grow',purpose:'The trees have lost their color and the old vines can no longer connect the forest to the river.',hint:'Find the faded grove and use the green pencil.'};
 if(!s.puzzles.sunlit)return {title:'Wake the sleeping flower',purpose:'Even restored vines need sunlight. The ancient mirrors can guide the light to the flower that remembers how the bridge was woven.',hint:'Visit the Sun Temple near the little house.'};
 if(!s.puzzles.bridgeBuilt)return {title:'Reconnect the forest',purpose:'The flower has revealed the pattern. Weave the living vines to restore the path between the forest and river.',hint:'Find the vine loom beside the old passage.'};
 return {title:'The forest says goodbye',purpose:'The forest is alive and the way downstream is open. The animals have helped Clarita remember the place where her story begins.',hint:'Cross the living bridge and follow the path to the pier.'};
}
