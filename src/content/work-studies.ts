import { currentProjects, internshipExperiences } from './portfolio';

export const studies = {
  orena: {
    title: 'From idea to event',
    story: 'I’m building Orena to help hosts plan events with an AI assistant. Give Rowan a starting point, then review the venue, food, and schedule in Studio.',
    gesture: 'Move the particles',
  },
  bigback: {
    title: 'Where does it rank?',
    story: 'I’m building BigBack to help friends find their next meal. Rate a spot, describe it, then compare it with places you’ve tried to see where it lands on your list.',
  },
  microsoft: {
    title: 'Catching impersonation emails',
    story: 'I built an agent that tags the intent behind impersonation emails. I tested whether synthetic examples helped on real emails held out of training. At the same false positive rate, recall rose from 69% to 81%.',
    gesture: 'Scan email signals',
  },
  remmie: {
    title: 'Computer vision on a device',
    story: 'I tested vision models using separate groups of patients for training and evaluation. Switching to 8-bit computation cut inference latency by 60% while costing less than one percentage point of accuracy.',
    gesture: 'Compress the model',
  },
  'bmc-helix': {
    title: 'Teaching an agent the schema',
    story: 'I built a system that generates schemas from metadata. Normalizing prompts with embeddings reduced invented fields by 35% on a test set of 1,200 labelled examples.',
    gesture: 'Map a field',
  },
  bmc: {
    title: 'Finding the right passage',
    story: 'I built a retrieval system with PyTorch and FAISS that handled over 1,000 queries a day. Compiling the embedding model and batching requests kept 99% of embedding lookups under 40 milliseconds.',
    gesture: 'Explore matches',
  },
  'rbc-data-scientist': {
    title: 'Finding unusual records',
    story: 'I built a model to flag unusual records in credit risk reporting. I also tested credit risk models on later periods of data to see how well their predictions held up over time.',
    gesture: 'Move the record',
  },
  'rbc-data-engineer': {
    title: 'Moving credit data',
    story: 'I built over 50 pipelines with Spark and Scala to move and transform financial data. I also automated 30 workflows with Python and Jenkins, reducing the need for manual oversight by 90%.',
    gesture: 'Trace the data',
  },
};

export type Study = keyof typeof studies;
export const work = [...currentProjects, ...internshipExperiences];
