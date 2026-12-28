import { withBase } from '../utils/url';

export interface Exhibition {
  id: string;
  type: string;
  title: string;
  venue: string;
  location: string;
  dateDisplay: string;
  isoStart: string;
  isoEnd: string;
  highlight?: boolean;
  description: string;
}

export interface Testimonial {
  author: string;
  source: string;
  quote: string;
}

export const SITE_INFO = {
  name: 'Jil — Artiste Peintre',
  shortName: 'Jil',
  civilFirstName: 'Sandra',
  tagline: 'Peindre les cris silencieux des porteurs de vie',
  subtitle: 'Artiste peintre engagée · Matières de seconde vie · Var, Provence',
  url: 'https://jilartistepeintre.fr',
  email: 'jil.art83@gmail.com',
  instagramHandle: '@jil.artiste.peintre',
  instagramUrl: 'https://www.instagram.com/jil.artiste.peintre/',
  facebookLabel: 'jil.artiste.peintre',
  region: 'Var (83) · Provence, France',
  manifesto: [
    'Très sensible à ce qui m’entoure, je place l’émotion au cœur de ma peinture. Je peins les cris silencieux des porteurs de vie, en opposant projections colorées et douceur du ressenti.',
    'Je mets en valeur la force dans la fragilité au travers des sujets que j’aborde. Le regard de mes animaux dit « je sais ce que tu fais, j’ai conscience de tes actes » ; mes montagnes invitent à l’ascension pour se retrouver face à soi-même ; mes femmes portent le silence des mots pour protéger la vie.',
    'Utopiste révoltée, pacifiste en colère, écologiste revendicatrice, mes peintures expriment mes combats profonds, mon ressenti face à la détresse du monde. Je veux remettre au premier plan nos essentiels : ceux qui créent la vie dans le respect et l’humilité.',
    'J’utilise des matériaux de seconde vie et aime à penser qu’un déchet puisse devenir une œuvre. La valeur des choses n’existe que par l’importance qu’on leur donne.',
  ],
  quote: {
    text: 'C’est dans les utopies d’aujourd’hui que sont les solutions de demain.',
    author: 'Pierre Rabhi',
  },
} as const;

export const EXHIBITIONS: Exhibition[] = [
  {
    id: 'siac-marseille-2026',
    type: 'Salon International',
    title: 'SIAC Marseille — Salon International d’Art Contemporain',
    venue: 'Parc Chanot',
    location: 'Marseille (13)',
    dateDisplay: 'Du 20 au 23 mars 2026',
    isoStart: '2026-03-20',
    isoEnd: '2026-03-23',
    highlight: true,
    description:
      'Présentation d’une sélection d’œuvres originales sur bois patiné, carton cannelé et grands formats au Salon International d’Art Contemporain de Marseille.',
  },
  {
    id: 'mdv-la-celle-2026',
    type: 'Exposition Personnelle',
    title: 'Maison des Vins Coteaux Varois en Provence',
    venue: 'MDV de La Celle',
    location: 'La Celle (83)',
    dateDisplay: 'Du 13 mai au 10 juin 2026',
    isoStart: '2026-05-13',
    isoEnd: '2026-06-10',
    description:
      'Un mois d’exposition au cœur de la Provence verte, mettant en dialogue les séries « Je sais… », « F’Âmes… » et les œuvres sur supports de seconde vie.',
  },
  {
    id: 'jartdin-grand-jas-2026',
    type: 'Événement & Exposition au Jardin',
    title: 'Galerie du J’Artdin du Grand Jas',
    venue: 'Création de l’événement & exposition dans un jardin',
    location: 'Bras (83)',
    dateDisplay: 'Le 30 mai 2026',
    isoStart: '2026-05-30',
    isoEnd: '2026-05-30',
    highlight: true,
    description:
      'Rencontre artistique à ciel ouvert imaginée par Jil : immersion des œuvres au cœur du végétal et échanges autour du vivant dans un jardin à Bras.',
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    author: 'Navarro Ed',
    source: 'Avis Google vérifié',
    quote:
      'Super expérience avec Sandra, toujours à l’écoute dans chaque détail, professionnelle, sérieuse incontestable. Très belle surprise, résultat sans précédent : une vraie artiste peintre. Je recommande vivement que vous preniez le temps de découvrir ses œuvres et, croyez-moi, vous serez agréablement surpris !',
  },
];

export const MATERIALS_PHILOSOPHY = [
  {
    id: 'carton',
    title: 'Carton kraft cannelé',
    subtitle: 'Déchirer pour révéler la structure interne',
    description:
      'Issu d’emballages récupérés, le carton kraft est travaillé à la main, pelé par strates afin de dévoiler le rythme graphique de ses cannelures. Sa teinte chaude devient peau, roche ou lumière.',
    sampleImage: withBase('/images/oeuvres/fames/symbiose.jpg'),
    sampleTitle: 'Symbiose… (81,5 × 82 cm)',
  },
  {
    id: 'bois',
    title: 'Bois brut & planches patinées',
    subtitle: 'Les veines et les nœuds comme mémoire du vivant',
    description:
      'Planches assemblées, bois de récupération aux rainures franches ou bois sombre : la fibre guide le geste, absorbe les lavis et contraste avec la vivacité des projections d’acrylique.',
    sampleImage: withBase('/images/oeuvres/je-sais/crepuscule.jpg'),
    sampleTitle: 'Crépuscule… (125 × 73 cm)',
  },
  {
    id: 'toile',
    title: 'Toile & grands formats engagés',
    subtitle: 'De l’intime 20 × 20 cm aux fresques manifestes 100 × 150 cm',
    description:
      'Sur châssis entoilé, Jil déploie aussi bien des miniatures vibrantes que de grands formats narratifs questionnant frontalement l’empreinte humaine sur la beauté fragile du monde.',
    sampleImage: withBase('/images/oeuvres/grands-formats/fragile.jpg'),
    sampleTitle: 'Fragile… (100 × 150 cm)',
  },
] as const;
