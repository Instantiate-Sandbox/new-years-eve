import goutGout from '../assets/panels/gout-gout.svg';
import austin from '../assets/panels/austin-appelbee.svg';
import t20 from '../assets/panels/t20-world-cup.svg';
import socceroos from '../assets/panels/socceroos.svg';
import euFta from '../assets/panels/eu-fta.svg';
import lions from '../assets/panels/brisbane-lions.svg';
import roosters from '../assets/panels/roosters.svg';
import epic from '../assets/panels/epic-elvis.svg';
import tourism from '../assets/panels/tourism.svg';
import pacific from '../assets/panels/pacific.svg';
import uluru from '../assets/panels/uluru.svg';
import reef from '../assets/panels/reef.svg';
import opera from '../assets/panels/opera-house.svg';
import bondi from '../assets/panels/bondi.svg';
import tasmania from '../assets/panels/tasmania.svg';
import koala from '../assets/panels/koala.svg';

export type Panel = {
  id: string;
  kind: 'story' | 'loved';
  title: string;
  body: string;
  image: string;
  source?: string;
};

export const panels: Panel[] = [
  { id: 'gout-gout', kind: 'story', image: goutGout, title: 'Gout Gout Shatters the 200m World Junior Record',
    body: 'In April at the 2026 Australian Athletics Championships in Sydney, Queensland sprinter Gout Gout won the Men’s 200m final in 19.67 seconds. The run broke both the Australian national record and the World Junior Record.' },
  { id: 'austin-appelbee', kind: 'story', image: austin, title: 'A Teenager’s Heroic Four-Hour Ocean Swim',
    body: 'Austin Appelbee swam for four hours through heavy seas to reach safety and raise the alarm after his mother, brother and sister were stranded in rough ocean waters, saving his family’s lives.' },
  { id: 't20-world-cup', kind: 'story', image: t20, title: 'Australia Wins the 2026 Women’s T20 World Cup',
    body: 'Australia’s women’s cricket team clinched the 2026 Women’s T20 World Cup in July, defeating England in the final with a dominant performance.' },
  { id: 'socceroos', kind: 'story', image: socceroos, title: 'The Socceroos’ Thrilling FIFA World Cup Run',
    body: 'In the expanded 48-team FIFA World Cup, the Socceroos reached the Round of 32. Fans across Australia celebrated when the team scored against Egypt in front of a roaring crowd at Dallas Stadium.' },
  { id: 'eu-fta', kind: 'story', image: euFta, title: 'Signing of the Australia–European Union Free Trade Agreement',
    body: 'In March, after eight years of negotiations, Australia and the European Union signed a landmark Free Trade Agreement, opening new export markets for Australian businesses and farmers.' },
  { id: 'brisbane-lions', kind: 'story', image: lions, title: 'Brisbane Lions Claim the AFL Premiership in a Thriller',
    body: 'At the MCG in September, the Brisbane Lions held off the Fremantle Dockers to win the 2026 AFL Grand Final by just 7 points, lifting the premiership cup in front of a packed house.' },
  { id: 'roosters', kind: 'story', image: roosters, title: 'Sydney Roosters Edge Out the Knights in a One-Point NRL Classic',
    body: 'Just over a week after the AFL decider, the Sydney Roosters narrowly defeated the Newcastle Knights 19–18 in the 2026 NRL Grand Final, a nail-biting one-point finish.' },
  { id: 'epic-elvis', kind: 'story', image: epic, title: 'Baz Luhrmann’s EPiC: Elvis Presley in Concert Hits Cinemas',
    body: 'In February, Baz Luhrmann released EPiC: Elvis Presley in Concert, an IMAX documentary assembled from 59 hours of long-lost concert reels. After its Sydney premiere it earned widespread acclaim.' },
  { id: 'tourism', kind: 'story', image: tourism, title: 'Record-Breaking Tourism Across Sydney and Tasmania',
    body: 'Sydney welcomed 68 million visitors in the 12 months to June, while Tasmania set winter tourism records as travellers flocked south for festivals like Dark Mofo.' },
  { id: 'pacific', kind: 'story', image: pacific, title: 'Major Pacific Partnerships Strengthened',
    body: 'In June, Australia and Vanuatu signed the Nakamal Agreement in Canberra on climate resilience, infrastructure and security. In July, new bilateral treaties followed with Fiji in Suva.' },
  { id: 'uluru', kind: 'loved', image: uluru, title: 'Uluru at Sunset', source: 'https://en.wikipedia.org/wiki/Uluru',
    body: 'Uluru is a sacred sandstone monolith in the heart of the Northern Territory. At dawn and dusk it glows deep red, and it is a World Heritage site cared for by the Anangu people.' },
  { id: 'reef', kind: 'loved', image: reef, title: 'The Great Barrier Reef', source: 'https://en.wikipedia.org/wiki/Great_Barrier_Reef',
    body: 'The world’s largest coral reef system stretches over 2,300 kilometres off Queensland. It is home to thousands of species of fish, coral and other marine life.' },
  { id: 'opera-house', kind: 'loved', image: opera, title: 'Sydney Harbour and the Opera House', source: 'https://en.wikipedia.org/wiki/Sydney_Opera_House',
    body: 'The Sydney Opera House, with its famous sail-like shells, opened in 1973 and is a World Heritage site. Every New Year’s Eve the harbour lights up around it.' },
  { id: 'bondi', kind: 'loved', image: bondi, title: 'Bondi Beach', source: 'https://en.wikipedia.org/wiki/Bondi_Beach',
    body: 'Bondi is one of Australia’s best-known beaches, loved for surf, the coastal walk to Coogee and the long summer days that define an Aussie holiday.' },
  { id: 'tasmania', kind: 'loved', image: tasmania, title: 'Wild Tasmania', source: 'https://en.wikipedia.org/wiki/Tasmania',
    body: 'Tasmania offers rugged mountains, ancient forests and some of the cleanest air in the world. On clear winter nights the southern lights sometimes glow overhead.' },
  { id: 'koala', kind: 'loved', image: koala, title: 'Koalas in the Gum Trees', source: 'https://en.wikipedia.org/wiki/Koala',
    body: 'Koalas spend most of the day sleeping in eucalyptus trees, which are also their food. They are one of Australia’s most-loved animals.' },
];
