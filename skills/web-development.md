# Web Development Skill

## Overview
Best practices, patterns, and guidelines for modern web development across frontend and backend.

## Frontend Development

### Component Architecture
- Keep components small and focused
- One component per file
- Use composition over inheritance
- Extract reusable logic into custom hooks

### State Management
**Local State**: useState for component-specific data
**Context**: For theme, user, app-wide state
**Global State**: Redux/Zustand for complex apps

### Styling Best Practices
- Mobile-first responsive design
- Use CSS variables for theming
- Tailwind for utility-first approach
- CSS Modules for component isolation
- Maintain 4.5:1 color contrast minimum

### Performance Optimization
```javascript
// Code splitting
const HeavyComponent = lazy(() => import('./HeavyComponent'));

// Image optimization
<Image 
  src="/image.jpg"
  alt="Description"
  width={800}
  height={600}
  loading="lazy"
/>

// Memoization
const memoizedValue = useMemo(() => expensiveComputation(data), [data]);
```

## Backend Development

### API Design
```javascript
// RESTful conventions
GET    /api/resources        // List all
GET    /api/resources/:id    // Get one
POST   /api/resources        // Create
PUT    /api/resources/:id    // Update (full)
PATCH  /api/resources/:id    // Update (partial)
DELETE /api/resources/:id    // Delete

// Consistent responses
{
  "success": true,
  "data": { },
  "meta": { "page": 1, "total": 100 }
}
```

### Authentication
```javascript
// JWT implementation
const token = jwt.sign(
  { userId: user.id },
  process.env.JWT_SECRET,
  { expiresIn: '7d' }
);

// Middleware
async function authMiddleware(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token' });
  
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
}
```

## Security Best Practices

### Input Validation
```javascript
// Always validate and sanitize
const schema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(8).required()
});

const { error, value } = schema.validate(req.body);
```

### SQL Injection Prevention
```javascript
// Bad: Vulnerable
const query = \`SELECT * FROM users WHERE email = '\${email}'\`;

// Good: Parameterized
const query = 'SELECT * FROM users WHERE email = ?';
db.query(query, [email]);
```

## Performance Checklist

- [ ] Images optimized and lazy-loaded
- [ ] Code split by route
- [ ] Critical CSS inlined
- [ ] Bundle size < 200KB
- [ ] Time to Interactive < 5s
- [ ] Lighthouse score > 90

---

**Key Principle**: Write code that's easy to read, test, and maintain.
