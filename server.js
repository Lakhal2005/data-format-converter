const express = require('express');
const path = require('path');
const convertRoutes = require('./routes/convert.routes');

const app = express();
const PORT = process.env.PORT || 3000;

// Parse incoming JSON bodies into req.body
app.use(express.json());

// Serve static frontend files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// Mount conversion API routes under /api
app.use('/api', convertRoutes);

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});