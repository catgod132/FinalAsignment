const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ugme_medicine_history';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// --- Mongoose Schemas & Models ---
const theorySchema = new mongoose.Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  theorist: { type: String, required: true },
  era: { type: String, required: true },
  column: { type: Number, required: true },
  lane: { type: Number, required: true },
  summary: { type: String, required: true },
  medicalTerms: [{ term: String, definition: String }],
  nextIds: [String],
  status: { type: String, default: 'evolved' }
});

const Theory = mongoose.model('Theory', theorySchema);

const searchLogSchema = new mongoose.Schema({
  query: { type: String, required: true, trim: true, maxlength: 200 },
  matchCount: { type: Number, default: 0 },
  matchedIds: [String],
  clientIp: { type: String },
  searchedAt: { type: Date, default: Date.now }
});

const SearchLog = mongoose.model('SearchLog', searchLogSchema);

// --- Seed Data Matching Prototype ---
const initialTheories = [
  {
    id: 'humoral',
    title: 'Humoral Theory',
    theorist: 'Hippocrates',
    era: '400 B.C.',
    column: 0,
    lane: 1,
    status: 'Origin',
    summary:
      'Hippocrates proposed that health depends on a balance of four vital bodily fluids rather than supernatural curses. Illness occurs when one fluid becomes too high or too low.',
    medicalTerms: [
      { term: 'Four Humors', definition: 'Blood, phlegm, yellow bile, and black bile—the four liquids ancient physicians believed governed health.' },
      { term: 'Homeostasis', definition: 'The internal balance of bodily systems required to stay healthy.' }
    ],
    nextIds: ['galen-anatomy', 'miasma', 'astrological']
  },
  {
    id: 'galen-anatomy',
    title: 'Anatomical Dogma',
    theorist: 'Galen',
    era: '160 A.D.',
    column: 1,
    lane: 0,
    status: 'Split',
    summary:
      'Galen mapped human organs by dissecting animals and taught that blood was constantly produced by the liver and consumed like fuel. His writings dominated Western medicine for over 1,300 years.',
    medicalTerms: [
      { term: 'Pneuma', definition: 'Vital spirits Galen believed were carried through arteries to give the body life and heat.' }
    ],
    nextIds: ['pulmonary', 'vesalius']
  },
  {
    id: 'miasma',
    title: '"Bad Air" Theory',
    theorist: 'Hippocrates & Roman Scholars',
    era: '400 B.C. – 1800s',
    column: 1,
    lane: 1,
    status: 'Split',
    summary:
      'Physicians believed diseases like cholera and the plague were caused by breathing in poisonous, foul-smelling mist ("miasma") rising from rotting waste and swamps.',
    medicalTerms: [
      { term: 'Miasma', definition: 'A noxious form of "bad air" or foul vapor thought to carry infectious illness.' }
    ],
    nextIds: ['seeds-of-disease']
  },
  {
    id: 'astrological',
    title: 'Astrological Medicine',
    theorist: 'Paracelsus & Medieval Scholars',
    era: '1200 – 1530 A.D.',
    column: 1,
    lane: 2,
    status: 'Split',
    summary:
      'Medieval doctors linked star alignments to organs, until Paracelsus challenged tradition by arguing the body works like a chemical laboratory treated with targeted minerals.',
    medicalTerms: [
      { term: 'Iatrochemistry', definition: 'An early branch of medicine combining chemistry and alchemy to treat disease with chemical compounds.' }
    ],
    nextIds: ['cellular-pathology']
  },
  {
    id: 'pulmonary',
    title: 'Pulmonary Circulation',
    theorist: 'Ibn al-Nafis',
    era: '1242 A.D.',
    column: 2,
    lane: 0,
    status: 'Evolved',
    summary:
      'Ibn al-Nafis disproved Galen’s claim that blood passed through invisible pores in the heart, showing blood travels from the right heart to the lungs to mix with air before returning to the left.',
    medicalTerms: [
      { term: 'Pulmonary Transit', definition: 'The movement of blood from the heart to the lungs to pick up oxygen and back to the heart.' }
    ],
    nextIds: ['harvey']
  },
  {
    id: 'vesalius',
    title: 'Empirical Human Anatomy',
    theorist: 'Andreas Vesalius',
    era: '1543 A.D.',
    column: 2,
    lane: 1,
    status: 'Evolved',
    summary:
      'By performing direct human dissections rather than relying on animal texts, Vesalius corrected over 200 errors in Galen’s anatomy and established observational anatomy.',
    medicalTerms: [
      { term: 'Dissection', definition: 'Careful anatomical examination of body structures to understand how organs connect and function.' }
    ],
    nextIds: ['harvey', 'cellular-pathology']
  },
  {
    id: 'seeds-of-disease',
    title: '"Seeds of Disease"',
    theorist: 'Girolamo Fracastoro',
    era: '1546 A.D.',
    column: 2,
    lane: 2,
    status: 'Evolved',
    summary:
      'Long before microscopes existed, Fracastoro proposed that epidemic diseases spread through tiny, invisible self-multiplying "seeds" passed by touch, objects, or air.',
    medicalTerms: [
      { term: 'Contagion', definition: 'The transmission of disease from one person to another through physical contact or particles.' }
    ],
    nextIds: ['germ-theory']
  },
  {
    id: 'harvey',
    title: 'Systemic Circulation',
    theorist: 'William Harvey',
    era: '1628 A.D.',
    column: 3,
    lane: 0,
    status: 'Merged',
    summary:
      'Combining Ibn al-Nafis’s lung pathway with Vesalius’s heart anatomy, Harvey proved the heart acts as a pump circulating blood in a continuous closed loop.',
    medicalTerms: [
      { term: 'Systemic Circulation', definition: 'The continuous loop carrying oxygenated blood from the heart to the body and returning deoxygenated blood.' }
    ],
    nextIds: ['modern-medicine']
  },
  {
    id: 'cellular-pathology',
    title: 'Cellular Pathology',
    theorist: 'Rudolf Virchow',
    era: '1858 A.D.',
    column: 3,
    lane: 1,
    status: 'Merged',
    summary:
      'Merging anatomy with microscopic science, Virchow showed that diseases arise from malfunction inside individual living cells rather than unbalanced fluids.',
    medicalTerms: [
      { term: 'Pathology', definition: 'The medical study of the structural and functional changes caused by disease.' }
    ],
    nextIds: ['modern-medicine']
  },
  {
    id: 'germ-theory',
    title: 'Germ Theory of Disease',
    theorist: 'Louis Pasteur & Robert Koch',
    era: '1860s – 1880s',
    column: 3,
    lane: 2,
    status: 'Evolved',
    summary:
      'Replacing Miasma theory and confirming Fracastoro’s "seeds," Pasteur and Koch proved under the microscope that specific bacteria and viruses cause specific infections.',
    medicalTerms: [
      { term: 'Pathogen', definition: 'A bacterium, virus, or other microorganism capable of causing disease.' }
    ],
    nextIds: ['modern-medicine']
  },
  {
    id: 'modern-medicine',
    title: 'Modern Evidence-Based Medicine',
    theorist: 'Modern Medical Community',
    era: 'Modern Era',
    column: 4,
    lane: 1,
    status: 'Modern',
    summary:
      'Today’s medical theory merges circulation, cellular pathology, germ theory, genetics, and clinical trials to diagnose and treat patients using rigorous scientific evidence.',
    medicalTerms: [
      { term: 'Evidence-Based Medicine', definition: 'Integrating the best clinical research with medical expertise and patient values.' }
    ],
    nextIds: []
  }
];

let dbConnected = false;

async function connectAndSeed() {
  try {
    await mongoose.connect(MONGO_URI, { serverSelectionTimeoutMS: 4000 });
    dbConnected = true;
    console.log('Connected to MongoDB');
    const count = await Theory.countDocuments();
    if (count === 0) {
      await Theory.insertMany(initialTheories);
      console.log('Seeded MongoDB with medical theories.');
    }
  } catch (err) {
    dbConnected = false;
    console.warn('MongoDB unavailable; using resilient in-memory fallback.');
  }
}

connectAndSeed();

// --- API Routes ---
app.get('/api/theories', async (req, res) => {
  try {
    if (dbConnected) {
      const theories = await Theory.find().sort({ column: 1, lane: 1 }).lean();
      return res.json({ data: theories });
    }
    return res.json({ data: initialTheories });
  } catch (err) {
    return res.json({ data: initialTheories });
  }
});

// Store what users search in MongoDB
app.post('/api/searches', async (req, res) => {
  try {
    const rawQuery = typeof req.body?.query === 'string' ? req.body.query.trim() : '';
    if (!rawQuery) {
      return res.status(400).json({ error: 'Search query cannot be empty.' });
    }

    const cleanQuery = rawQuery.slice(0, 200);
    const matchCount = Number.isFinite(Number(req.body?.matchCount))
      ? Math.max(0, Math.floor(Number(req.body.matchCount)))
      : 0;
    const matchedIds = Array.isArray(req.body?.matchedIds)
      ? req.body.matchedIds.filter((id) => typeof id === 'string').slice(0, 50)
      : [];

    const clientIp =
      req.headers['x-forwarded-for']?.toString().split(',')[0].trim() ||
      req.socket?.remoteAddress ||
      'unknown';

    if (!dbConnected) {
      return res.status(202).json({ stored: false, reason: 'Database offline; search not persisted.' });
    }

    const log = await SearchLog.create({
      query: cleanQuery,
      matchCount,
      matchedIds,
      clientIp
    });

    return res.status(201).json({ stored: true, id: log._id });
  } catch (err) {
    console.error('Failed to save search log:', err.message);
    return res.status(500).json({ stored: false, error: 'Failed to log search.' });
  }
});

// View recent user searches (e.g., GET http://<wifi-ip>:3000/api/searches)
app.get('/api/searches', async (req, res) => {
  try {
    if (!dbConnected) {
      return res.json({ data: [], dbConnected: false });
    }
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 25));
    const logs = await SearchLog.find().sort({ searchedAt: -1 }).limit(limit).lean();
    return res.json({ data: logs, dbConnected: true });
  } catch (err) {
    return res.status(500).json({ error: 'Failed to retrieve search logs.' });
  }
});

// --- Explicit Routes for the 3 HTML Pages ---
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));
app.get('/timeline', (req, res) => res.sendFile(path.join(__dirname, 'public', 'timeline.html')));
app.get('/sources', (req, res) => res.sendFile(path.join(__dirname, 'public', 'sources.html')));

// Fallback catch-all
app.get('*', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

process.on('uncaughtException', (err) => console.error('Prevented crash:', err));
process.on('unhandledRejection', (err) => console.error('Prevented crash:', err));

function getLocalIpv4Addresses() {
  const interfaces = os.networkInterfaces();
  const addresses = [];

  for (const name of Object.keys(interfaces)) {
    for (const net of interfaces[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        addresses.push(net.address);
      }
    }
  }

  return addresses;
}

app.listen(PORT, HOST, () => {
  const lanIps = getLocalIpv4Addresses();
  console.log(`Server running locally at http://localhost:${PORT}`);
  if (lanIps.length > 0) {
    lanIps.forEach((ip) => {
      console.log(`Local Wi-Fi access:   http://${ip}:${PORT}`);
    });
  } else {
    console.log('No external IPv4 interface detected. Check your Wi-Fi connection.');
  }
});