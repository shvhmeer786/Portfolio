import { currentProjects, internshipExperiences } from './portfolio';

export const studies = {
  orena: {
    title: 'Getting people together',
    story: 'I’m building Orena to help people plan events with an AI agent. The part I care about is what happens between “we should meet up” and a plan everyone can put on their calendar.',
    gesture: 'Pull the invitation',
  },
  bigback: {
    title: 'Where would your friends eat?',
    story: 'BigBack is a way to discover places through friends. Share a meal, rank it against your favourites, and see where your friends have been eating. We’re starting at Waterloo.',
  },
  microsoft: {
    title: 'Catching impersonation emails',
    story: 'I built an agent that tags the intent behind impersonation emails. I tested whether synthetic examples helped on real emails held out of training. At the same false positive rate, recall rose from 69% to 81%.',
    gesture: 'Scan the letter',
  },
  remmie: {
    title: 'Computer vision on a device',
    story: 'I tested vision models using separate groups of patients for training and evaluation. Switching to 8-bit computation cut inference latency by 60% while costing less than one percentage point of accuracy.',
    gesture: 'Slide the focus line',
  },
  'bmc-helix': {
    title: 'Teaching an agent the schema',
    story: 'I built a system that generates schemas from metadata. Normalizing prompts with embeddings reduced invented fields by 35% on a test set of 1,200 labelled examples.',
    gesture: 'Turn the helix',
  },
  bmc: {
    title: 'Finding the right passage',
    story: 'I built a retrieval system with PyTorch and FAISS that handled over 1,000 queries a day. Compiling the embedding model and batching requests kept 99% of embedding lookups under 40 milliseconds.',
    gesture: 'Fan through the documents',
  },
  'rbc-data-scientist': {
    title: 'Finding unusual records',
    story: 'I built a model to flag unusual records in credit risk reporting. I also tested credit risk models on later periods of data to see how well their predictions held up over time.',
    gesture: 'Move the outlier',
  },
  'rbc-data-engineer': {
    title: 'Moving credit data',
    story: 'I built over 50 pipelines with Spark and Scala to move and transform financial data. I also automated 30 workflows with Python and Jenkins, reducing the need for manual oversight by 90%.',
    gesture: 'Bend the streams',
  },
};

export type Study = keyof typeof studies;
export const work = [...currentProjects, ...internshipExperiences];
