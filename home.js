// The words and the small demos on the home page. Each card changes something you can see on the house. `on` names the labels that lead to it.
// What the demos do is in static/home.js. The house itself is the app's own, copied from our-week by build.js.
const pick = (type, name, list, on = []) => `<div class="picks">${list.map((t, i) => `<label><input type="${type}" name="${name}" value="${i}"${on.includes(i) ? ' checked' : ''}><span>${t}</span></label>`).join('')}</div>`;
const chore = (t, who, cls, when, done) => `<label class="chore"><input type="checkbox" name="chore" data-who="${cls}"${done ? ' checked' : ''}><span><b>${t}</b><small>${when}</small></span><i class="${cls}" title="${who}">${who === 'Either' ? '' : who[0]}</i></label>`;

export const CARDS = [
  { id: 'chores', on: 'a b both', title: 'Finish a chore, light a window', demo: chore('Take out the bins', 'Adeline', 'a', 'Every week') + chore('Change the sheets', 'Nathan', 'b', 'Takes turns') + chore('Water the plants', 'Either', 'both', 'Every week'), say: '3 chores. I would begin with the shortest. It gives an impression of momentum.' },
  { id: 'savings', on: 'jar', title: 'Watch the big things get closer', demo: `<div class="goal"><b>New sofa</b><span><b id="d-saved">€900</b> of €1,800</span></div><div class="bar"><i id="d-bar" style="width:50%"></i></div><label class="range"><span>Each month <b id="d-month">€150</b></span><input type="range" name="monthly" min="50" max="450" step="50" value="150"></label><p id="d-ready">Ready in 6 months</p><button type="button" class="act" data-do="save">Set aside €150</button>`, say: '50% towards “New sofa”. One might almost begin to choose the colour.' },
  { id: 'advances', on: 'scale', title: 'Know who paid for what', demo: `<p class="q" id="d-owes">Nathan owes Adeline €70</p>${pick('checkbox', 'paid', ['Adeline paid the plumber, €140', 'Nathan paid the garage, €220'], [0])}<button type="button" class="act" data-do="settle">Settle everything</button>`, say: '€70 are due from Nathan. A gentle word usually suffices. I can also cough.' },
  { id: 'plans', on: 'plans', title: 'Have something to look forward to', demo: `<p class="q">What’s on today?</p>${pick('checkbox', 'plan', ['Climbing', 'Dinner with Ines and Paul', 'The cinema, finally', 'A swim'], [1])}`, say: 'Today, “Dinner with Ines and Paul”. The house will manage without you. It always says so, at least.' },
  { id: 'shopping', on: 'basket', title: 'One list, two pairs of hands', demo: `<p class="q">Tap what you need</p>${pick('checkbox', 'item', ['Olive oil', 'Lemons', 'Coffee', 'Dishwasher salt', 'Candles', 'Something nice'], [0, 1, 2])}`, say: '3 to buy, including “Olive oil”. The cellar, I am pleased to say, wants for nothing.' },
  { id: 'notes', on: 'mail', title: 'Leave a word for the other', demo: `<p class="q">A note for Nathan</p>${pick('radio', 'note', ['Thank you for this morning.', 'The last yoghurt is yours.', 'Good luck today.'])}`, say: 'No letters today. Three words to Nathan would be enough. You know which ones.' },
];
export const FAQ = [
  ['Who is Shared Home for?', 'Two people who share a home and want to see the same picture of it: chores, plans, dinners, shopping, savings and who owes whom.'],
  ['Do I need to install something?', 'No. It opens in your browser. You can also add it to the home screen of your phone, where it opens full screen like any other app.'],
  ['Does it work without a connection?', 'You can read the last data saved on your phone. To change something, you need to be online.'],
  ['Does it move money or connect to our bank?', 'No. Savings and advances only keep count, in euros. Payments stay between you and your bank.'],
  ['Which languages does it speak?', 'English and French. Each device can use its own, so you don’t have to agree on one.'],
];
