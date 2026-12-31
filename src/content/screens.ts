export interface Screen { id: string; title: string; body: string; art: string; }

export const screens: Screen[] = [
  { id: 'southern-cross', title: 'Under the Southern Cross', art: 'southern-cross',
    body: 'Five bright stars have guided travellers across this land and its seas for thousands of years. Tonight they watch over the last hours of the year.' },
  { id: 'wattle', title: 'Golden Wattle', art: 'wattle',
    body: 'Fluffy gold blossoms are Australia’s floral emblem. A little sunshine you can carry into the new year.' },
  { id: 'reef', title: 'Reef Colours', art: 'reef',
    body: 'Coral, fish and a thousand shades of blue. The reef reminds us how much life thrives when we look after it.' },
  { id: 'outback', title: 'The Red Centre', art: 'outback',
    body: 'Endless red earth under a huge sky. Quiet, wide and full of stories, it is a great place to think about what comes next.' },
  { id: 'eucalypt', title: 'Gum Trees and Birdsong', art: 'eucalypt',
    body: 'Silver-green leaves, peeling bark and the laughter of kookaburras. The bush sounds like home.' },
  { id: 'sunrise', title: 'First Light', art: 'sunrise',
    body: 'Every new year begins with a sunrise. This one will arrive over the harbour, the beach, the paddock, wherever you are.' },
  { id: 'harbour', title: 'Harbour Lights', art: 'harbour',
    body: 'Ferries, ripples and a thousand reflections. The water turns into a mirror for the night sky.' },
  { id: 'beach', title: 'Summer Shores', art: 'beach',
    body: 'Warm sand, salty air and long evenings. Summer in Australia means friends, family and a late sunset.' },
  { id: 'rainforest', title: 'Rainforest Green', art: 'rainforest',
    body: 'Ferns, ancient trees and the hum of life in every leaf. Nature takes its time, and so can we.' },
  { id: 'celebrate', title: 'Raise a Glass', art: 'celebrate',
    body: 'Here is to the people we love, the things we made this year and the things we are about to build. Happy New Year!' },
];
