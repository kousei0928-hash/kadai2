module.exports = async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  const q = typeof req.query?.q === 'string' ? req.query.q.trim() : '';
  if (!q) {
    return res.status(400).json({ error: 'Missing query parameter: q' });
  }

  const webhookUrl = process.env.SLACK_WEBHOOK_URL;
  if (!webhookUrl) {
    console.error('[notify] SLACK_WEBHOOK_URL is not configured');
    return res.status(500).json({ error: 'SLACK_WEBHOOK_URL is not configured' });
  }

  try {
    const slackResponse = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        text: `New q received: ${q}`,
      }),
    });

    if (!slackResponse.ok) {
      const detail = await slackResponse.text();
      console.error('[notify] Slack webhook request failed', {
        status: slackResponse.status,
        detail,
      });
      return res.status(502).json({
        error: 'Slack webhook request failed',
        detail,
      });
    }

    return res.status(200).json({
      ok: true,
      message: 'Slack notification sent',
      q,
    });
  } catch (error) {
    console.error('[notify] Unexpected server error', error);
    return res.status(500).json({
      error: 'Unexpected server error',
      detail: error instanceof Error ? error.message : String(error),
    });
  }
};
