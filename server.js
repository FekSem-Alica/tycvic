'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

// Load simple .env if present (zero external dependencies)
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
    if (key && !(key in process.env)) process.env[key] = val;
  }
}

const PORT = Number(process.env.PORT || 3456);
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

// Persistent session store on disk so restarts never log users out
const SESSIONS_FILE = path.join(__dirname, '.sessions.json');
const sessions = new Map();
try {
  if (fs.existsSync(SESSIONS_FILE)) {
    const raw = JSON.parse(fs.readFileSync(SESSIONS_FILE, 'utf8'));
    Object.entries(raw || {}).forEach(([k, v]) => sessions.set(k, v));
  }
} catch {}

function saveSessions() {
  try {
    const obj = {};
    for (const [k, v] of sessions.entries()) obj[k] = v;
    fs.writeFileSync(SESSIONS_FILE, JSON.stringify(obj), 'utf8');
  } catch {}
}

async function ensureValidGoogleToken(session) {
  if (!session.google?.access_token) return null;
  const now = Date.now();
  if (session.google.expires_at && now < session.google.expires_at - 60000) {
    return session.google.access_token;
  }
  if (!session.google.refresh_token || !isGoogleConfigured()) {
    return session.google.access_token;
  }
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: session.google.refresh_token,
        grant_type: 'refresh_token'
      })
    });
    const data = await res.json();
    if (res.ok && data.access_token) {
      session.google.access_token = data.access_token;
      session.google.expires_at = Date.now() + ((data.expires_in || 3600) * 1000);
      saveSessions();
    }
  } catch {}
  return session.google.access_token;
}

function parseCookies(req) {
  const list = {};
  const header = req.headers.cookie;
  if (!header) return list;
  header.split(';').forEach((part) => {
    const idx = part.indexOf('=');
    if (idx > -1) {
      const k = part.slice(0, idx).trim();
      const v = decodeURIComponent(part.slice(idx + 1).trim());
      list[k] = v;
    }
  });
  return list;
}

function getBaseUrl(req) {
  if (process.env.APP_BASE_URL) return process.env.APP_BASE_URL.replace(/\/+$/, '');
  const proto = (req.headers['x-forwarded-proto'] || 'http').split(',')[0].trim();
  const host = req.headers['x-forwarded-host'] || req.headers.host || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function getOrCreateSession(req, res) {
  const cookies = parseCookies(req);
  let sid = cookies.tycvic_sid;
  if (!sid || !sessions.has(sid)) {
    sid = crypto.randomBytes(24).toString('hex');
    sessions.set(sid, { google: null, strava: null });
    const isHttps = getBaseUrl(req).startsWith('https://');
    res.setHeader('Set-Cookie', `tycvic_sid=${sid}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${isHttps ? '; Secure' : ''}`);
    saveSessions();
  }
  return { sid, session: sessions.get(sid) };
}

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (chunk) => {
      data += chunk;
      if (data.length > 10 * 1024 * 1024) {
        reject(new Error('Payload too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(data));
    req.on('error', reject);
  });
}

function isGoogleConfigured() {
  return Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
}

async function ensureValidGoogleHealthToken(session) {
  if (!session.googleHealth?.access_token) return null;
  const now = Date.now();
  if (session.googleHealth.expires_at && now < session.googleHealth.expires_at - 60000) {
    return session.googleHealth.access_token;
  }
  if (!session.googleHealth.refresh_token || !isGoogleConfigured()) {
    return session.googleHealth.access_token;
  }
  try {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        client_secret: process.env.GOOGLE_CLIENT_SECRET,
        refresh_token: session.googleHealth.refresh_token,
        grant_type: 'refresh_token'
      })
    });
    const data = await res.json();
    if (res.ok && data.access_token) {
      session.googleHealth.access_token = data.access_token;
      session.googleHealth.expires_at = Date.now() + ((data.expires_in || 3600) * 1000);
      saveSessions();
    }
  } catch {}
  return session.googleHealth.access_token;
}

function isStravaConfigured() {
  return Boolean(process.env.STRAVA_CLIENT_ID && process.env.STRAVA_CLIENT_SECRET);
}

function isFitbitConfigured() {
  return Boolean(process.env.FITBIT_CLIENT_ID && process.env.FITBIT_CLIENT_SECRET);
}

async function ensureValidFitbitToken(session) {
  if (!session.fitbit?.access_token) return null;
  const now = Date.now();
  if (session.fitbit.expires_at && now < session.fitbit.expires_at - 60000) {
    return session.fitbit.access_token;
  }
  if (!session.fitbit.refresh_token || !isFitbitConfigured()) return session.fitbit.access_token;
  try {
    const basic = Buffer.from(`${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`).toString('base64');
    const res = await fetch('https://api.fitbit.com/oauth2/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${basic}`,
        'Content-Type': 'application/x-www-form-urlencoded'
      },
      body: new URLSearchParams({
        grant_type: 'refresh_token',
        refresh_token: session.fitbit.refresh_token
      })
    });
    const data = await res.json();
    if (res.ok && data.access_token) {
      session.fitbit.access_token = data.access_token;
      session.fitbit.refresh_token = data.refresh_token || session.fitbit.refresh_token;
      session.fitbit.expires_at = Date.now() + ((data.expires_in || 28800) * 1000);
      saveSessions();
    }
  } catch {}
  return session.fitbit.access_token;
}

async function ensureDriveFolder(accessToken) {
  const q = encodeURIComponent("name='TyCvic' and mimeType='application/vnd.google-apps.folder' and trashed=false");
  const listRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,name)`, {
    headers: { Authorization: `Bearer ${accessToken}` }
  });
  const listData = await listRes.json();
  if (listData.files && listData.files.length > 0) return listData.files[0].id;

  const createRes = await fetch('https://www.googleapis.com/drive/v3/files', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      name: 'TyCvic',
      mimeType: 'application/vnd.google-apps.folder'
    })
  });
  const created = await createRes.json();
  return created.id;
}

async function handleApi(req, res, urlObj) {
  const pathname = urlObj.pathname;
  const { session } = getOrCreateSession(req, res);

  if (pathname === '/api/config' && req.method === 'GET') {
    return sendJson(res, 200, {
      googleConfigured: isGoogleConfigured(),
      stravaConfigured: isStravaConfigured(),
      fitbitConfigured: isFitbitConfigured(),
      googleConnected: Boolean(session.google?.access_token),
      googleHealthConnected: Boolean(session.googleHealth?.access_token),
      googleUser: session.google?.user || null,
      stravaConnected: Boolean(session.strava?.access_token),
      stravaAthlete: session.strava?.athlete || null,
      fitbitConnected: Boolean(session.fitbit?.access_token)
    });
  }

  // Google Health OAuth Start (dedicated token with ONLY Google Health scopes — health.googleapis.com rejects mixed drive/profile scopes!)
  if (pathname === '/auth/google-health' && req.method === 'GET') {
    if (!isGoogleConfigured()) {
      res.writeHead(302, { Location: '/?notice=google_not_configured' });
      return res.end();
    }
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${getBaseUrl(req)}/auth/google/callback`;
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', [
      'https://www.googleapis.com/auth/googlehealth.activity_and_fitness.readonly',
      'https://www.googleapis.com/auth/googlehealth.health_metrics_and_measurements.readonly'
    ].join(' '));
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    authUrl.searchParams.set('state', 'health');
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  // Google OAuth Start
  if (pathname === '/auth/google' && req.method === 'GET') {
    if (!isGoogleConfigured()) {
      res.writeHead(302, { Location: '/?notice=google_not_configured' });
      return res.end();
    }
    const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${getBaseUrl(req)}/auth/google/callback`;
    const authUrl = new URL('https://accounts.google.com/o/oauth2/v2/auth');
    authUrl.searchParams.set('client_id', process.env.GOOGLE_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'openid email profile https://www.googleapis.com/auth/drive.file');
    authUrl.searchParams.set('access_type', 'offline');
    authUrl.searchParams.set('prompt', 'consent');
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  // Google OAuth Callback
  if (pathname === '/auth/google/callback' && req.method === 'GET') {
    const code = urlObj.searchParams.get('code');
    if (!code || !isGoogleConfigured()) {
      res.writeHead(302, { Location: '/?notice=google_auth_failed' });
      return res.end();
    }
    try {
      const redirectUri = process.env.GOOGLE_REDIRECT_URI || `${getBaseUrl(req)}/auth/google/callback`;
      const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          code,
          client_id: process.env.GOOGLE_CLIENT_ID,
          client_secret: process.env.GOOGLE_CLIENT_SECRET,
          redirect_uri: redirectUri,
          grant_type: 'authorization_code'
        })
      });
      const tokens = await tokenRes.json();
      if (!tokenRes.ok || !tokens.access_token) {
        console.error('Google OAuth token exchange failed:', tokens);
        res.writeHead(302, { Location: '/?notice=google_auth_failed' });
        return res.end();
      }
      const isHealthFlow = urlObj.searchParams.get('state') === 'health';
      if (isHealthFlow) {
        session.googleHealth = {
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token || session.googleHealth?.refresh_token || null,
          expires_at: Date.now() + ((tokens.expires_in || 3600) * 1000)
        };
        saveSessions();
        res.writeHead(302, { Location: '/?notice=google_health_connected' });
        return res.end();
      }
      const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${tokens.access_token}` }
      });
      const user = await userRes.json();
      if (!userRes.ok) {
        console.error('Google OAuth userinfo failed:', user);
        res.writeHead(302, { Location: '/?notice=google_auth_failed' });
        return res.end();
      }
      session.google = {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token || session.google?.refresh_token || null,
        expires_at: Date.now() + ((tokens.expires_in || 3600) * 1000),
        user: { name: user.name, email: user.email, picture: user.picture }
      };
      saveSessions();
      res.writeHead(302, { Location: '/?notice=google_connected' });
      return res.end();
    } catch (err) {
      console.error('Google OAuth callback error:', err);
      res.writeHead(302, { Location: '/?notice=google_auth_failed' });
      return res.end();
    }
  }

  // Google Drive Read/Write Sync (TyCvic/workouts.json)
  if (pathname === '/api/drive/sync' && req.method === 'GET') {
    const token = await ensureValidGoogleToken(session);
    if (!token) return sendJson(res, 401, { error: 'Not authenticated' });
    try {
      const folderId = await ensureDriveFolder(token);
      const q = encodeURIComponent(`name='workouts.json' and '${folderId}' in parents and trashed=false`);
      const listRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id,modifiedTime)`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const listData = await listRes.json();
      if (!listData.files || !listData.files.length) {
        return sendJson(res, 200, { found: false, data: null });
      }
      const fileId = listData.files[0].id;
      const dlRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const jsonData = await dlRes.json();
      return sendJson(res, 200, { found: true, modifiedTime: listData.files[0].modifiedTime, data: jsonData });
    } catch (err) {
      return sendJson(res, 500, { error: 'Drive sync read failed' });
    }
  }

  if (pathname === '/api/drive/sync' && req.method === 'POST') {
    const token = await ensureValidGoogleToken(session);
    if (!token) return sendJson(res, 401, { error: 'Not authenticated' });
    try {
      const bodyStr = await readBody(req);
      const folderId = await ensureDriveFolder(token);
      if (!folderId) {
        console.error('Drive sync POST: failed to ensure TyCvic folder');
        return sendJson(res, 500, { error: 'Google Drive folder access failed (try signing in again)' });
      }
      const q = encodeURIComponent(`name='workouts.json' and '${folderId}' in parents and trashed=false`);
      const listRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id)`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const listData = await listRes.json();
      if (!listRes.ok) {
        console.error('Drive list error:', listRes.status, listData);
        return sendJson(res, listRes.status, { error: listData?.error?.message || 'Google Drive list failed' });
      }
      let writeRes;
      if (listData.files && listData.files.length) {
        const fileId = listData.files[0].id;
        writeRes = await fetch(`https://www.googleapis.com/upload/drive/v3/files/${fileId}?uploadType=media`, {
          method: 'PATCH',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          body: bodyStr
        });
      } else {
        const boundary = '-------tycvic314159';
        const metadata = JSON.stringify({ name: 'workouts.json', parents: [folderId] });
        const multipart =
          `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n` +
          `--${boundary}\r\nContent-Type: application/json\r\n\r\n${bodyStr}\r\n--${boundary}--`;
        writeRes = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': `multipart/related; boundary=${boundary}`
          },
          body: multipart
        });
      }
      if (!writeRes.ok) {
        const errBody = await writeRes.text().catch(() => '');
        console.error('Drive write error:', writeRes.status, errBody);
        return sendJson(res, writeRes.status, { error: `Google Drive write failed (${writeRes.status})` });
      }
      return sendJson(res, 200, { ok: true, syncedAt: new Date().toISOString() });
    } catch (err) {
      console.error('Drive sync POST exception:', err);
      return sendJson(res, 500, { error: 'Drive sync write failed' });
    }
  }

  // Google Health API v4 Activities (paginated full history) + Heart Rate Rollup
  if (pathname === '/api/google-health/activities' && req.method === 'GET') {
    const token = await ensureValidGoogleHealthToken(session);
    if (!token) return sendJson(res, 401, { error: 'Not authenticated' });
    try {
      const rawPoints = [];
      let pageToken = '';
      for (let page = 0; page < 15; page++) {
        const qp = new URLSearchParams({ pageSize: '100' });
        if (pageToken) qp.set('pageToken', pageToken);
        const exRes = await fetch(`https://health.googleapis.com/v4/users/me/dataTypes/exercise/dataPoints?${qp.toString()}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const exData = await exRes.json();
        if (!exRes.ok) {
          if (page === 0) {
            console.error('Google Health API error:', exRes.status, exData);
            return sendJson(res, exRes.status, { error: exData?.error?.message || 'Google Health API error', details: exData });
          }
          break;
        }
        if (Array.isArray(exData.dataPoints)) rawPoints.push(...exData.dataPoints);
        if (!exData.nextPageToken) break;
        pageToken = exData.nextPageToken;
      }
      // Sort newest first so HR curves are fetched for the latest workouts
      rawPoints.sort((a, b) => new Date(b.exercise?.interval?.startTime || 0) - new Date(a.exercise?.interval?.startTime || 0));
      console.log(`Google Health fetched ${rawPoints.length} total exercises`);
      const parseDurSec = (s) => {
        if (!s) return 0;
        const m = String(s).match(/([\d.]+)s/);
        return m ? parseFloat(m[1]) : 0;
      };
      const sportLabels = {
        RUNNING: 'Beh', WALKING: 'Chôdza', CYCLING: 'Bicykel', BIKING: 'Bicykel',
        SWIMMING: 'Plávanie', HIKING: 'Turistika', STRENGTH_TRAINING: 'Posilňovanie',
        WEIGHTLIFTING: 'Posilňovanie', PILATES: 'Pilates', YOGA: 'Joga',
        FIELD_HOCKEY: 'Pozemný hokej', FLOORBALL: 'Florbal', OTHER: 'Iný pohyb'
      };

      const mapped = [];
      for (let i = 0; i < rawPoints.length; i++) {
        const dp = rawPoints[i];
        const ex = dp.exercise || {};
        const iv = ex.interval || {};
        const ms = ex.metricsSummary || {};
        const startTime = iv.startTime || new Date().toISOString();
        const endTime = iv.endTime || startTime;
        const durMin = Math.max(1, Math.round((new Date(endTime).getTime() - new Date(startTime).getTime()) / 60000));
        const distKm = ms.distanceMillimeters ? Math.round((Number(ms.distanceMillimeters) / 1000000) * 100) / 100 : null;
        const elevM = ms.elevationGainMillimeters ? Math.round(Number(ms.elevationGainMillimeters) / 1000) : null;
        const avgHr = ms.averageHeartRateBeatsPerMinute ? Math.round(Number(ms.averageHeartRateBeatsPerMinute)) : null;
        const steps = ms.steps ? parseInt(ms.steps, 10) : null;
        const zoneMinutes = ms.activeZoneMinutes ? parseInt(ms.activeZoneMinutes, 10) : null;
        const avgCadence = ms.mobilityMetrics?.avgCadenceStepsPerMinute ? Math.round(Number(ms.mobilityMetrics.avgCadenceStepsPerMinute)) : null;
        const avgPace = distKm && distKm > 0.2 ? Math.round((durMin / distKm) * 100) / 100 : null;
        const rawType = String(ex.exerciseType || 'OTHER').toUpperCase();
        const title = sportLabels[rawType] || rawType.replace(/_/g, ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());
        const deviceName = dp.dataSource?.device?.displayName || dp.dataSource?.platform || 'Google Health';

        let hrZones = null;
        const hzd = ms.heartRateZoneDurations;
        if (hzd) {
          const z1 = Math.round(parseDurSec(hzd.lightTime) / 60);
          const z2 = Math.round(parseDurSec(hzd.moderateTime) / 60);
          const z3 = Math.round((parseDurSec(hzd.vigorousTime) * 0.55) / 60);
          const z4 = Math.round((parseDurSec(hzd.vigorousTime) * 0.45) / 60);
          const z5 = Math.round(parseDurSec(hzd.peakTime) / 60);
          const tot = z1 + z2 + z3 + z4 + z5;
          if (tot > 0) {
            hrZones = [z1, z2, z3, z4, z5].map((m, idx) => ({ zone: idx + 1, min: m, pct: Math.round((m / tot) * 100) }));
          }
        }

        mapped.push({
          externalId: `ghealth_${dp.name || startTime}`,
          source: 'google_health',
          watchSource: deviceName,
          title,
          sportType: title,
          startedAt: startTime,
          _endTime: endTime,
          durationMin: durMin,
          calories: Math.round(Number(ms.caloriesKcal) || durMin * 6.2),
          avgHr,
          maxHr: null,
          minHr: null,
          hrSamples: null,
          hrZones,
          distanceKm: distKm,
          elevationGain: elevM,
          avgCadence,
          avgPace,
          steps,
          zoneMinutes
        });
      }

      // Fetch HR rollup curves for up to 25 most recent workouts (in parallel batches of 5)
      let loggedRollupError = false;
      const hrLimit = Math.min(mapped.length, 25);
      const fetchHrCurve = async (item) => {
        if (!item.startedAt || !item._endTime || item._endTime === item.startedAt) return;
        try {
          const windowSize = item.durationMin > 120 ? '120s' : '60s';
          const hrRes = await fetch('https://health.googleapis.com/v4/users/me/dataTypes/heart-rate/dataPoints:rollUp', {
            method: 'POST',
            headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
            body: JSON.stringify({
              range: { startTime: item.startedAt, endTime: item._endTime },
              windowSize,
              pageSize: 250
            })
          });
          if (!hrRes.ok) {
            if (!loggedRollupError) {
              loggedRollupError = true;
              const errTxt = await hrRes.text().catch(() => '');
              console.error('Google Health HR rollUp error:', hrRes.status, errTxt.slice(0, 300));
            }
            return;
          }
          const hrJson = await hrRes.json();
          const buckets = Array.isArray(hrJson.rollupDataPoints) ? hrJson.rollupDataPoints.slice() : [];
          // Google Health returns rollupDataPoints newest-first; sort chronologically ascending
          buckets.sort((a, b) => new Date(a.startTime || a.interval?.startTime || 0) - new Date(b.startTime || b.interval?.startTime || 0));
          const getHrObj = (b) => b.heartRate || b.heartRateRollupValue || b.value?.heartRate || b.value || {};
          const vals = buckets
            .map((b) => {
              const h = getHrObj(b);
              return Number(h.beatsPerMinuteAvg || h.beatsPerMinute || 0);
            })
            .filter((n) => n > 30);
          const maxVals = buckets
            .map((b) => {
              const h = getHrObj(b);
              return Number(h.beatsPerMinuteMax || h.beatsPerMinuteAvg || h.beatsPerMinute || 0);
            })
            .filter((n) => n > 30);
          const minVals = buckets
            .map((b) => {
              const h = getHrObj(b);
              return Number(h.beatsPerMinuteMin || h.beatsPerMinuteAvg || h.beatsPerMinute || 0);
            })
            .filter((n) => n > 30);
          if (vals.length >= 3) {
            const step = Math.max(1, Math.floor(vals.length / 60));
            item.hrSamples = [];
            for (let k = 0; k < vals.length; k += step) item.hrSamples.push(Math.round(vals[k]));
            item.minHr = Math.round(Math.min(...(minVals.length ? minVals : vals)));
            item.maxHr = Math.round(Math.max(...(maxVals.length ? maxVals : vals)));
            if (!item.avgHr) item.avgHr = Math.round(vals.reduce((s, n) => s + n, 0) / vals.length);
          }
        } catch (e) {
          if (!loggedRollupError) {
            loggedRollupError = true;
            console.error('Google Health HR rollUp exception:', e.message);
          }
        }
      };
      for (let i = 0; i < hrLimit; i += 5) {
        await Promise.all(mapped.slice(i, Math.min(i + 5, hrLimit)).map(fetchHrCurve));
      }
      mapped.forEach((item) => { delete item._endTime; });
      return sendJson(res, 200, { activities: mapped });
    } catch (err) {
      console.error('Google Health sync exception:', err);
      return sendJson(res, 500, { error: 'Failed to load Google Health activities' });
    }
  }

  // Strava OAuth (Garmin / Xiaomi bridge)
  if (pathname === '/auth/strava' && req.method === 'GET') {
    if (!isStravaConfigured()) {
      res.writeHead(302, { Location: '/?notice=strava_not_configured' });
      return res.end();
    }
    const redirectUri = process.env.STRAVA_REDIRECT_URI || `${getBaseUrl(req)}/auth/strava/callback`;
    const authUrl = new URL('https://www.strava.com/oauth/authorize');
    authUrl.searchParams.set('client_id', process.env.STRAVA_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('scope', 'activity:read_all');
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  if (pathname === '/auth/strava/callback' && req.method === 'GET') {
    const code = urlObj.searchParams.get('code');
    if (!code || !isStravaConfigured()) {
      res.writeHead(302, { Location: '/?notice=strava_auth_failed' });
      return res.end();
    }
    try {
      const tokenRes = await fetch('https://www.strava.com/oauth/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_id: process.env.STRAVA_CLIENT_ID,
          client_secret: process.env.STRAVA_CLIENT_SECRET,
          code,
          grant_type: 'authorization_code'
        })
      });
      const data = await tokenRes.json();
      session.strava = {
        access_token: data.access_token,
        refresh_token: data.refresh_token,
        athlete: data.athlete ? `${data.athlete.firstname || ''} ${data.athlete.lastname || ''}`.trim() : 'Strava'
      };
      saveSessions();
      res.writeHead(302, { Location: '/?notice=strava_connected' });
      return res.end();
    } catch (err) {
      res.writeHead(302, { Location: '/?notice=strava_auth_failed' });
      return res.end();
    }
  }

  if (pathname === '/api/strava/activities' && req.method === 'GET') {
    if (!session.strava?.access_token) return sendJson(res, 401, { error: 'Strava not connected' });
    try {
      const actRes = await fetch('https://www.strava.com/api/v3/athlete/activities?per_page=30', {
        headers: { Authorization: `Bearer ${session.strava.access_token}` }
      });
      const items = await actRes.json();
      const mapped = (Array.isArray(items) ? items : []).map((a) => {
        const durSec = a.moving_time || a.elapsed_time || 0;
        const distKm = a.distance ? Math.round((a.distance / 1000) * 100) / 100 : null;
        const avgPace = distKm && distKm > 0.2 ? Math.round(((durSec / 60) / distKm) * 100) / 100 : null;
        return {
          externalId: `strava_${a.id}`,
          stravaId: a.id,
          source: 'strava',
          watchSource: a.device_name || 'Strava',
          title: a.name,
          sportType: a.sport_type || a.type || 'Workout',
          startedAt: a.start_date,
          durationMin: Math.max(1, Math.round(durSec / 60)),
          calories: a.calories ? Math.round(a.calories) : (a.kilojoules ? Math.round(a.kilojoules * 0.239) : Math.round((durSec / 60) * 6.5)),
          avgHr: a.average_heartrate ? Math.round(a.average_heartrate) : null,
          maxHr: a.max_heartrate ? Math.round(a.max_heartrate) : null,
          distanceKm: distKm,
          elevationGain: a.total_elevation_gain ? Math.round(a.total_elevation_gain) : null,
          avgCadence: a.average_cadence ? Math.round(a.average_cadence) : null,
          avgPace,
          sufferScore: a.suffer_score || null
        };
      });
      return sendJson(res, 200, { activities: mapped });
    } catch (err) {
      return sendJson(res, 500, { error: 'Failed to load Strava activities' });
    }
  }

  if (pathname === '/api/strava/activity-details' && req.method === 'GET') {
    if (!session.strava?.access_token) return sendJson(res, 401, { error: 'Strava not connected' });
    const id = urlObj.searchParams.get('id');
    if (!id) return sendJson(res, 400, { error: 'Missing activity id' });
    try {
      const headers = { Authorization: `Bearer ${session.strava.access_token}` };
      const [detRes, strRes] = await Promise.all([
        fetch(`https://www.strava.com/api/v3/activities/${encodeURIComponent(id)}`, { headers }),
        fetch(`https://www.strava.com/api/v3/activities/${encodeURIComponent(id)}/streams?keys=heartrate,time&key_by_type=true`, { headers })
      ]);
      const det = detRes.ok ? await detRes.json() : {};
      const streams = strRes.ok ? await strRes.json() : {};
      const rawHr = Array.isArray(streams?.heartrate?.data) ? streams.heartrate.data.filter((n) => Number.isFinite(n) && n > 30) : [];
      // Downsample HR curve to ~40 points for clean SVG sparkline
      let hrSamples = [];
      if (rawHr.length > 0) {
        const step = Math.max(1, Math.floor(rawHr.length / 40));
        for (let i = 0; i < rawHr.length; i += step) hrSamples.push(Math.round(rawHr[i]));
      }
      const minHr = rawHr.length ? Math.round(Math.min(...rawHr)) : null;
      return sendJson(res, 200, {
        calories: det.calories ? Math.round(det.calories) : null,
        avgHr: det.average_heartrate ? Math.round(det.average_heartrate) : null,
        maxHr: det.max_heartrate ? Math.round(det.max_heartrate) : null,
        minHr,
        hrSamples,
        rawHrCount: rawHr.length,
        deviceName: det.device_name || null
      });
    } catch (err) {
      return sendJson(res, 500, { error: 'Failed to load Strava details' });
    }
  }

  // Fitbit / Google Pixel Watch OAuth
  if (pathname === '/auth/fitbit' && req.method === 'GET') {
    if (!isFitbitConfigured()) {
      res.writeHead(302, { Location: '/?notice=fitbit_not_configured' });
      return res.end();
    }
    const redirectUri = process.env.FITBIT_REDIRECT_URI || `${getBaseUrl(req)}/auth/fitbit/callback`;
    const authUrl = new URL('https://www.fitbit.com/oauth2/authorize');
    authUrl.searchParams.set('response_type', 'code');
    authUrl.searchParams.set('client_id', process.env.FITBIT_CLIENT_ID);
    authUrl.searchParams.set('redirect_uri', redirectUri);
    authUrl.searchParams.set('scope', 'activity heartrate weight profile');
    res.writeHead(302, { Location: authUrl.toString() });
    return res.end();
  }

  if (pathname === '/auth/fitbit/callback' && req.method === 'GET') {
    const code = urlObj.searchParams.get('code');
    if (!code || !isFitbitConfigured()) {
      res.writeHead(302, { Location: '/?notice=fitbit_auth_failed' });
      return res.end();
    }
    try {
      const redirectUri = process.env.FITBIT_REDIRECT_URI || `${getBaseUrl(req)}/auth/fitbit/callback`;
      const basic = Buffer.from(`${process.env.FITBIT_CLIENT_ID}:${process.env.FITBIT_CLIENT_SECRET}`).toString('base64');
      const tokenRes = await fetch('https://api.fitbit.com/oauth2/token', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        },
        body: new URLSearchParams({
          client_id: process.env.FITBIT_CLIENT_ID,
          grant_type: 'authorization_code',
          redirect_uri: redirectUri,
          code
        })
      });
      const data = await tokenRes.json();
      if (!tokenRes.ok || !data.access_token) {
        console.error('Fitbit OAuth token failed:', data);
        res.writeHead(302, { Location: '/?notice=fitbit_auth_failed' });
        return res.end();
      }
      session.fitbit = {
        access_token: data.access_token,
        refresh_token: data.refresh_token || null,
        expires_at: Date.now() + ((data.expires_in || 28800) * 1000),
        user_id: data.user_id || null
      };
      saveSessions();
      res.writeHead(302, { Location: '/?notice=fitbit_connected' });
      return res.end();
    } catch (err) {
      console.error('Fitbit OAuth callback error:', err);
      res.writeHead(302, { Location: '/?notice=fitbit_auth_failed' });
      return res.end();
    }
  }

  if (pathname === '/api/fitbit/activities' && req.method === 'GET') {
    const token = await ensureValidFitbitToken(session);
    if (!token) return sendJson(res, 401, { error: 'Fitbit not connected' });
    try {
      const tomorrow = new Date(Date.now() + 86400000).toISOString().slice(0, 10);
      const actRes = await fetch(`https://api.fitbit.com/1/user/-/activities/list.json?beforeDate=${tomorrow}&sort=desc&limit=20&offset=0`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await actRes.json();
      const items = Array.isArray(data.activities) ? data.activities : [];
      const mapped = items.map((a) => {
        const durMin = Math.max(1, Math.round((a.activeDuration || a.duration || 0) / 60000));
        const distKm = a.distance ? Math.round((a.distanceUnit === 'Mile' ? a.distance * 1.60934 : a.distance) * 100) / 100 : null;
        const avgPace = distKm && distKm > 0.2 ? Math.round((durMin / distKm) * 100) / 100 : null;
        const fZones = Array.isArray(a.heartRateZones) ? a.heartRateZones : [];
        let hrZones = null;
        if (fZones.length) {
          const getM = (namePart) => {
            const z = fZones.find((x) => String(x.name || '').toLowerCase().includes(namePart));
            return z ? Math.round(z.minutes || 0) : 0;
          };
          const z1 = getM('out of range');
          const z2 = getM('fat burn');
          const z3 = Math.round(getM('cardio') * 0.55);
          const z4 = Math.round(getM('cardio') * 0.45);
          const z5 = getM('peak');
          const tot = Math.max(1, z1 + z2 + z3 + z4 + z5);
          if (z1 + z2 + z3 + z4 + z5 > 0) {
            hrZones = [z1, z2, z3, z4, z5].map((m, idx) => ({ zone: idx + 1, min: m, pct: Math.round((m / tot) * 100) }));
          }
        }
        return {
          externalId: `fitbit_${a.logId}`,
          source: 'fitbit',
          watchSource: (a.source && a.source.name) ? a.source.name : 'Google Pixel Watch / Fitbit',
          title: a.activityName || 'Fitbit Activity',
          sportType: a.activityName || 'Workout',
          startedAt: a.startTime,
          durationMin: durMin,
          calories: Math.round(a.calories || durMin * 6.2),
          avgHr: a.averageHeartRate ? Math.round(a.averageHeartRate) : null,
          maxHr: null,
          hrZones,
          distanceKm: distKm,
          avgPace,
          steps: a.steps || null,
          zoneMinutes: a.activeZoneMinutes?.totalMinutes || null,
          elevationGain: a.elevationGain ? Math.round(a.elevationGain) : null
        };
      });
      return sendJson(res, 200, { activities: mapped });
    } catch (err) {
      return sendJson(res, 500, { error: 'Failed to load Fitbit activities' });
    }
  }

  if (pathname === '/auth/logout' && req.method === 'POST') {
    session.google = null;
    session.googleHealth = null;
    session.strava = null;
    session.fitbit = null;
    saveSessions();
    return sendJson(res, 200, { ok: true });
  }

  return sendJson(res, 404, { error: 'Not found' });
}

function serveStatic(req, res, urlObj) {
  let reqPath = decodeURIComponent(urlObj.pathname);
  if (reqPath === '/') reqPath = '/index.html';
  const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, '');
  let filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    return res.end('Forbidden');
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(PUBLIC_DIR, 'index.html');
  }

  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': 'no-cache, no-store, must-revalidate'
  });
  fs.createReadStream(filePath).pipe(res);
}

const server = http.createServer((req, res) => {
  const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  if (urlObj.pathname === '/health' && req.method === 'GET') {
    return sendJson(res, 200, { ok: true, app: 'tycvic' });
  }
  if (urlObj.pathname.startsWith('/api/') || urlObj.pathname.startsWith('/auth/')) {
    handleApi(req, res, urlObj);
  } else {
    serveStatic(req, res, urlObj);
  }
});

const HOST = process.env.HOST || '0.0.0.0';
server.listen(PORT, HOST, () => {
  console.log(`TyCvič beží na http://localhost:${PORT} (sieť: http://0.0.0.0:${PORT})`);
});
