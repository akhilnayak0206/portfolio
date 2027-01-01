export type TapeId = 'hello' | 'career' | 'stack' | 'projects' | 'jam' | 'hire';

export type Tape = {
  id: TapeId;
  title: string;
  about: string;
  sticker: string;
  room: string; // colour the whole page floods with
  night: string; // the same room with the lights off
  ink: string; // text colour on the lit room
  shell: string; // cassette plastic
  stripe: string; // cassette label stripe
  bpm: number;
  transpose: number;
};

export const TAPES: Tape[] = [
  { id: 'hello', title: 'Hello', about: 'Who I am', sticker: 'Said hi', room: '#ee5430', night: '#40130c', ink: '#1f0b12', shell: '#ffd14a', stripe: '#1f5fd6', bpm: 92, transpose: 0 },
  { id: 'career', title: 'Career', about: 'Jobs, promotions and awards by year', sticker: 'Level up', room: '#1d55c9', night: '#0a1d4d', ink: '#ffffff', shell: '#ff8fb0', stripe: '#ee5430', bpm: 100, transpose: 3 },
  { id: 'stack', title: 'The stack', about: 'My tools, as a band you can mix', sticker: 'Full stack', room: '#f79ab4', night: '#42132a', ink: '#1f0b12', shell: '#2b65dc', stripe: '#ffd14a', bpm: 108, transpose: -2 },
  { id: 'projects', title: 'Projects', about: 'Everything I have built, with code', sticker: 'All built', room: '#fcc42c', night: '#3a2705', ink: '#1f0b12', shell: '#ee5430', stripe: '#1d55c9', bpm: 96, transpose: 5 },
  { id: 'jam', title: 'Jam', about: 'A 30-second rhythm game', sticker: 'Jammed', room: '#351743', night: '#1e0b29', ink: '#ffffff', shell: '#f2ede6', stripe: '#ff5f8f', bpm: 104, transpose: 0 },
  { id: 'hire', title: 'Hire me', about: 'Leave me a message', sticker: 'Hired?', room: '#14a899', night: '#04312d', ink: '#1f0b12', shell: '#351743', stripe: '#fcc42c', bpm: 88, transpose: -4 },
];

export const CHANNELS = [
  { name: 'Front end', plays: 'melody', key: 'd', color: '#ff7a59', skills: ['React', 'Next.js', 'Redux', 'React Native', 'Angular', 'JavaScript'] },
  { name: 'Back end', plays: 'bass', key: 'f', color: '#fcc42c', skills: ['Node.js', 'Python', 'Express', 'GraphQL', 'Socket.IO', 'AWS', 'Docker'] },
  { name: 'Data', plays: 'drums', key: 'j', color: '#5b93ff', skills: ['SQL', 'MongoDB', 'Mongoose', 'Sequelize', 'Firebase'] },
  { name: 'AI', plays: 'chords', key: 'k', color: '#ff8fb0', skills: ['Python', 'AI features'] },
];
