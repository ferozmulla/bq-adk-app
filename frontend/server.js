import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { exec } from 'child_process';
import util from 'util';
import { GoogleAuth } from 'google-auth-library';

const execPromise = util.promisify(exec);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 8080;

const auth = new GoogleAuth({
  scopes: 'https://www.googleapis.com/auth/cloud-platform',
  projectId: 'firstargolisproject-338816',
});

async function getAuthHeader() {
  try {
    const client = await auth.getClient();
    const tokenRes = await client.getAccessToken();
    const token = typeof tokenRes === 'string' ? tokenRes : tokenRes?.token;
    return token ? `Bearer ${token}` : null;
  } catch (err) {
    console.error('Failed to acquire GCP access token:', err);
    return null;
  }
}

app.use(cors());
app.use(express.json());

// Disable browser caching for static assets and API endpoints
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.set('Pragma', 'no-cache');
  res.set('Expires', '0');
  next();
});

// Serve static frontend assets from dist directory if present
const distPath = path.join(__dirname, 'dist');
if (fs.existsSync(distPath)) {
  app.use(express.static(distPath));
}

// Health check endpoint for Cloud Run
app.get('/health', (req, res) => {
  res.status(200).send('OK');
});

// API Chat endpoint forwarding requests to the Router Agent
app.post('/api/chat', async (req, res) => {
  const { query, sessionId } = req.body;

  if (!query) {
    return res.status(400).json({ error: 'Query is required' });
  }

  try {
    const routerEndpoint = process.env.ROUTER_AGENT_ENDPOINT || 'https://us-central1-aiplatform.googleapis.com/v1/projects/firstargolisproject-338816/locations/us-central1/reasoningEngines/3532389461683863552';

    if (routerEndpoint && (routerEndpoint.includes('reasoningEngines') || routerEndpoint.startsWith('http'))) {
      const baseUrl = routerEndpoint.replace(/\:(query|streamQuery|\/api|\/api\/a2a\/app).*$/, '').replace(/\/+$/, '');
      const authHeader = await getAuthHeader();

      const headers = {
        'Content-Type': 'application/json',
      };
      if (authHeader) {
        headers['Authorization'] = authHeader;
      }

      let activeSessionId = sessionId;

      // Create session if missing or starting with 'session-'
      if (!activeSessionId || typeof activeSessionId !== 'string' || activeSessionId.startsWith('session-')) {
        try {
          console.log('[BFF] Creating session via async_create_session...');
          const sessRes = await fetch(`${baseUrl}:query`, {
            method: 'POST',
            headers,
            body: JSON.stringify({
              class_method: 'async_create_session',
              input: { user_id: 'web-user' },
            }),
          });

          if (sessRes.ok) {
            const sessData = await sessRes.json();
            activeSessionId = sessData?.output?.id;
            console.log('[BFF] Successfully created Agent Runtime session ID:', activeSessionId);
          } else {
            const errText = await sessRes.text();
            console.error('[BFF] Session creation HTTP error:', sessRes.status, errText);
          }
        } catch (e) {
          console.error('[BFF] Session creation exception:', e.message);
        }
      }

      if (!activeSessionId || activeSessionId.startsWith('session-')) {
        console.error('[BFF] Error: Could not obtain a valid Agent Runtime session ID');
        return res.status(500).json({
          error: 'Failed to create agent runtime session. Please try again.',
        });
      }

      console.log(`[BFF] Executing async_stream_query for message: "${query}" with session: "${activeSessionId}"`);

      const streamRes = await fetch(`${baseUrl}:streamQuery`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          class_method: 'async_stream_query',
          input: {
            user_id: 'web-user',
            session_id: activeSessionId,
            message: query,
          },
        }),
      });

      if (!streamRes.ok) {
        const errText = await streamRes.text();
        console.error('[BFF] Agent Runtime streamQuery HTTP error:', streamRes.status, errText);
        return res.status(streamRes.status).json({
          error: `Agent Runtime error (${streamRes.status}): ${errText}`,
        });
      }

      const rawText = await streamRes.text();
      console.log('[BFF] Stream response byte length:', rawText.length);

      const lines = rawText.split('\n').filter(Boolean);
      const blocks = [];

      for (const line of lines) {
        try {
          const event = JSON.parse(line);
          const author = event.author || 'router_agent';
          const parts = event.content?.parts || [];
          for (const p of parts) {
            if (p.text) {
              blocks.push({ agentName: author, text: p.text });
            }
          }
        } catch (e) {
          // ignore framing lines
        }
      }

      let responseText = '';
      let agentName = 'router_agent';

      if (blocks.length > 0) {
        const lastAuthor = blocks[blocks.length - 1].agentName;
        agentName = lastAuthor;
        responseText = blocks
          .filter(b => b.agentName === lastAuthor)
          .map(b => b.text)
          .join('\n')
          .trim();
      }

      console.log(`[BFF] Returning response from agent "${agentName}", text length: ${responseText.length}`);

      return res.json({
        text: responseText || 'Received empty response from agent.',
        agentName,
        sessionId: activeSessionId,
      });
    }

    // Fallback response if endpoint not configured
    return res.status(500).json({ error: 'ROUTER_AGENT_ENDPOINT environment variable is not configured' });
  } catch (error) {
    console.error('[BFF] Error in /api/chat handler:', error);
    res.status(500).json({
      error: 'Failed to process request',
      message: error.message || 'Agent invocation error',
    });
  }
});

// SPA fallback: render index.html for all client-side routes
app.use((req, res) => {
  const indexPath = path.join(__dirname, 'dist', 'index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(200).send('ADK Data Agents BFF Proxy');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`BFF Proxy server running on port ${PORT}`);
});
