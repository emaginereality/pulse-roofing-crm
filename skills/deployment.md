# Deployment Skill

## Overview
Deployment guides for Netlify, Vercel, and Google Cloud Platform.

## Netlify

### Configuration (netlify.toml)
```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
```

### Functions
```javascript
// netlify/functions/api.js
exports.handler = async (event) => {
  return {
    statusCode: 200,
    body: JSON.stringify({ message: "Success" })
  };
};
```

### Deployment
- Connect GitHub repo
- Set build command and publish directory
- Add environment variables
- Deploy!

## Vercel

### Configuration (vercel.json)
```json
{
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "DENY" }
      ]
    }
  ]
}
```

### API Routes
```javascript
// api/hello.js
export default function handler(req, res) {
  res.status(200).json({ message: 'Hello' });
}
```

### Deployment
- Import Git repository
- Framework auto-detected
- Configure environment variables
- Deploy!

## Google Cloud Platform

### Cloud Run
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8080
CMD ["npm", "start"]
```

### Deploy
```bash
gcloud run deploy app \
  --source . \
  --region us-central1 \
  --allow-unauthenticated
```

## CI/CD with GitHub Actions

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: npm ci
      - run: npm test
      - run: npm run build
      - name: Deploy
        run: netlify deploy --prod
        env:
          NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
```

## Environment Variables

### Setup
- **Netlify**: Site settings → Environment
- **Vercel**: Settings → Environment Variables
- **GCP**: Cloud Console → Configuration

### Best Practices
- Never commit secrets
- Use different values for staging/production
- Document all variables in .env.example
- Rotate regularly

## Pre-Deployment Checklist

- [ ] Tests passing
- [ ] Build successful locally
- [ ] Environment variables documented
- [ ] SSL configured
- [ ] Error monitoring setup
- [ ] Analytics configured

## Post-Deployment

- [ ] Verify deployment
- [ ] Check error logs
- [ ] Test critical flows
- [ ] Monitor performance

---

**Remember**: Automate everything. Monitor everything. Have rollback plans!
