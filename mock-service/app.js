const express = require('express');
const app = express();

const port = process.env.MOCK_PORT || 8081;
const failureRate = parseFloat(process.env.MOCK_SERVICE_FAILURE_RATE) || 0.0;
const delayMs = parseInt(process.env.MOCK_SERVICE_DELAY_MS, 10) || 0;

app.get('/health', (req, res) => res.status(200).send('OK'));

app.get('/enriched', (req, res) => {
  const userId = req.query.userId;
  
  setTimeout(() => {
    if (Math.random() < failureRate) {
      const errorStatus = Math.random() > 0.5 ? 500 : 503;
      return res.status(errorStatus).json({ error: 'Mock service random failure' });
    }

    res.status(200).json({
      userId: userId,
      recentActivity: ['login', 'view_profile', 'update_settings'],
      loyaltyScore: Math.floor(Math.random() * 100) + 1
    });
  }, delayMs);
});

app.listen(port, () => {
  console.log(`Mock service running on port ${port} with failure rate ${failureRate} and delay ${delayMs}ms`);
});
