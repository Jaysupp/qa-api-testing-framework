const jsonServer = require('json-server');
const server = jsonServer.create();
const router = jsonServer.router('db.json');
const middlewares = jsonServer.defaults();
const fs = require('fs');
const path = require('path');

server.use(middlewares);
server.use(jsonServer.bodyParser);

// Mock JWT token generation
const generateToken = (payload) => {
  return Buffer.from(JSON.stringify(payload)).toString('base64') + '.mock-signature';
};

// Middleware to extract user from mock token
server.use((req, res, next) => {
  if (req.headers.authorization) {
    const token = req.headers.authorization.split(' ')[1];
    try {
      const base64Payload = token.split('.')[0];
      const payload = JSON.parse(Buffer.from(base64Payload, 'base64').toString('utf-8'));
      
      if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) {
         return res.status(401).json({ error: 'Token expired' });
      }
      
      req.user = payload;
    } catch (e) {
      // Invalid token
    }
  }
  next();
});

// POST /login
server.post('/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  try {
    const dbPath = path.join(__dirname, 'db.json');
    if (!fs.existsSync(dbPath)) {
      return res.status(500).json({ error: 'Database not found. Please generate db.json first.' });
    }
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    const user = db.users.find(u => u.email === email);

    if (user && user.password === password) {
       const token = generateToken({ id: user.id, email: user.email, role: user.role });
       const { password: _, ...userWithoutPassword } = user;
       return res.status(200).json({ token, user: userWithoutPassword });
    } else {
       return res.status(401).json({ error: 'Invalid email or password' });
    }
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /register
server.post('/register', (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email, and password are required' });
  }

  try {
    const dbPath = path.join(__dirname, 'db.json');
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    
    if (db.users.find(u => u.email === email)) {
      return res.status(400).json({ error: 'Email already exists' });
    }

    const newId = db.users.length > 0 ? Math.max(...db.users.map(u => u.id)) + 1 : 1;
    const newUser = {
      id: newId,
      name,
      email,
      password,
      role: 'user', // Default role for new registrations
      avatar: 'https://cloudflare-ipfs.com/ipfs/Qmd3W5DuhgHirLHGVixi6V76LhCkZUz6pnFt5AJBiyvHye/avatar/1.jpg',
      bio: '',
      createdAt: new Date().toISOString()
    };

    db.users.push(newUser);
    fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));

    const token = generateToken({ id: newUser.id, email: newUser.email, role: newUser.role });
    const { password: _, ...userWithoutPassword } = newUser;
    return res.status(201).json({ token, user: userWithoutPassword });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /logout
server.post('/logout', (req, res) => {
  res.status(200).json({ message: 'Successfully logged out' });
});

// Role-based Access Control Middleware
server.use((req, res, next) => {
  const resourceMatch = req.path.match(/^\/(questions|answers)(\/(\d+))?/);
  if (!resourceMatch) return next();

  const resource = resourceMatch[1];
  const id = resourceMatch[3];

  // Anyone can read
  if (req.method === 'GET') return next();

  // Authentication check for modifying
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized. Token required.' });
  }

  const dbPath = path.join(__dirname, 'db.json');
  const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));

  if (req.method === 'POST') {
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({ error: 'Request body cannot be empty' });
    }
    if (resource === 'questions' && req.body.title && req.body.title.length > 255) {
      return res.status(400).json({ error: 'Title is too long' });
    }
    // Users can create their own questions and answers
    req.body.userId = req.user.id;
    return next();
  }

  if (req.method === 'PUT' || req.method === 'PATCH') {
    // Users can edit their own questions and answers
    const item = db[resource].find(x => x.id == id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    
    if (item.userId !== req.user.id) {
      return res.status(403).json({ error: 'Forbidden. You can only edit your own items.' });
    }
    return next();
  }

  if (req.method === 'DELETE') {
    // Admins can delete any question or answer
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden. Only admins can delete.' });
    }
    return next();
  }

  next();
});

// Dynamic Answer Count Middleware
server.use((req, res, next) => {
  const dbPath = path.join(__dirname, 'db.json');
  if (fs.existsSync(dbPath)) {
    const db = JSON.parse(fs.readFileSync(dbPath, 'utf-8'));
    let updated = false;
    db.questions.forEach(q => {
      const count = db.answers.filter(a => a.questionId === q.id).length;
      if (q.answerCount !== count) {
        q.answerCount = count;
        updated = true;
      }
    });
    if (updated) {
      fs.writeFileSync(dbPath, JSON.stringify(db, null, 2));
    }
  }
  next();
});

// Query Translator Middleware
server.use((req, res, next) => {
  if (req.path === '/questions' && req.method === 'GET') {
    if (req.query.page) {
      if (parseInt(req.query.page) < 1) {
        return res.status(400).json({ error: 'Page must be greater than 0' });
      }
      req.query._page = req.query.page;
      delete req.query.page;
    }
    if (req.query.limit) {
      req.query._limit = req.query.limit;
      delete req.query.limit;
    }
    if (req.query.search) {
      req.query.title_like = req.query.search;
      delete req.query.search;
    }
    if (req.query.topic) {
      req.query.topicId = req.query.topic;
      delete req.query.topic;
    }
    if (req.query.sort === 'latest') {
      req.query._sort = 'createdAt';
      req.query._order = 'desc';
      delete req.query.sort;
    } else if (req.query.sort === 'most_answered') {
      req.query._sort = 'answerCount';
      req.query._order = 'desc';
      delete req.query.sort;
    }
  }
  next();
});

// Use default router for CRUD
server.use(router);

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`JSON Server is running with auth endpoints on http://localhost:${PORT}`);
});
