import re
with open('backend/server.ts', 'r') as f:
    content = f.read()

# Add imports if not exist
if 'import jwt' not in content:
    content = content.replace("import express from 'express';", "import express from 'express';\nimport jwt from 'jsonwebtoken';\nimport bcrypt from 'bcrypt';")

# Add JWT_SECRET
if 'const JWT_SECRET =' not in content:
    content = content.replace("const app = express();", "const JWT_SECRET = process.env.JWT_SECRET || 'fallback-secret-123';\nconst app = express();")

# Inject the /api/auth/login route
login_route = '''
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password, isAdmin } = req.body;
    
    if (isAdmin) {
      if (username === 'chainquest60' && password === 'chainquest604369') { // GM Login
        const token = jwt.sign({ id: 'GM', role: 'GM', isGm: true }, JWT_SECRET, { expiresIn: '12h' });
        return res.json({ success: true, token, user: { name: 'Game Master', role: 'GM', isGm: true } });
      }
      return res.status(401).json({ error: 'Invalid GM credentials' });
    }
    
    const playerRow = db.prepare("SELECT * FROM players WHERE name = ?").get(username) as any;
    if (!playerRow) return res.status(401).json({ error: 'Invalid credentials' });
    
    const match = await bcrypt.compare(password, playerRow.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign(
      { id: playerRow.id, role: playerRow.role, name: playerRow.name },
      JWT_SECRET,
      { expiresIn: '12h' }
    );
    return res.json({ success: true, token, user: { name: playerRow.name, role: playerRow.role } });
  } catch (err) {
    res.status(500).json({ error: 'Internal server error' });
  }
});
'''

# Find a good place to inject it. e.g. before "app.post('/api/games'"
content = content.replace("app.post(\"/api/games\"", login_route + "\napp.post(\"/api/games\"")

with open('backend/server.ts', 'w') as f:
    f.write(content)
