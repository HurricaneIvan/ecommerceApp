// Seeds the ecom-application API with sample products and one demo customer,
// registered WITH a password so you can log in as them.
//
//   node scripts/seed.mjs            (defaults to http://localhost:8080)
//   API=http://localhost:8080 node scripts/seed.mjs
//
// Services use Postgres, so data persists across restarts. Re-running is safe:
// the demo user is created once (skipped if it already exists).

const API = process.env.API ?? 'http://localhost:8080'

// Real product photography (Unsplash CDN). Each was visually vetted to be a
// clean, category-appropriate shot with no third-party brand logos. The query
// params render a crisp 1000×1000 square that matches the storefront's cards.
const IMG = (id) => `https://images.unsplash.com/photo-${id}?w=1000&h=1000&fit=crop&q=80`

const products = [
  {
    name: 'Aurora Laptop Pro 16"',
    description: 'Blazing multi-core performance and all-day battery for pros.',
    price: 2499.0,
    stockQuantity: 25,
    category: 'Laptops',
    imageUrl: IMG('1531297484001-80022131f5a1'),
  },
  {
    name: 'Aurora Laptop Air 15"',
    description: 'Impossibly thin and light, yet strikingly fast for everyday work.',
    price: 1299.0,
    stockQuantity: 40,
    category: 'Laptops',
    imageUrl: IMG('1496181133206-80ce9b88a853'),
  },
  {
    name: 'Zenith Phone Pro',
    description: 'A pro-grade camera system and durable design in your pocket.',
    price: 999.0,
    stockQuantity: 60,
    category: 'Phones',
    imageUrl: IMG('1580910051074-3eb694886505'),
  },
  {
    name: 'Zenith Phone',
    description: 'A total powerhouse everyday phone with a stunning display.',
    price: 799.0,
    stockQuantity: 80,
    category: 'Phones',
    imageUrl: IMG('1511707171634-5f897ff02aa9'),
  },
  {
    name: 'Slate Tablet Pro 13"',
    description: 'Unbelievably thin and light with a brilliant XDR display.',
    price: 1299.0,
    stockQuantity: 30,
    category: 'Tablets',
    imageUrl: IMG('1544244015-0df4b3ffc6b0'),
  },
  {
    name: 'Slate Tablet Air',
    description: 'Serious performance in a colorful, ultraportable design.',
    price: 599.0,
    stockQuantity: 45,
    category: 'Tablets',
    imageUrl: IMG('1587033411391-5d9e51cce126'),
  },
  {
    name: 'Pulse Smartwatch',
    description: 'A bigger display and your essential health companion.',
    price: 399.0,
    stockQuantity: 70,
    category: 'Wearables',
    imageUrl: IMG('1546868871-7041f2a55e12'),
  },
  {
    name: 'Echo Buds Pro',
    description: 'Immersive sound with adaptive active noise cancellation.',
    price: 249.0,
    stockQuantity: 120,
    category: 'Audio',
    imageUrl: IMG('1572569511254-d8f925fe2cbb'),
  },
]

const demoUser = {
  firstName: 'Demo',
  lastName: 'Customer',
  email: 'demo@example.com',
  phone: '555-0100',
  password: 'demo1234',
  address: {
    street: '1 Infinite Loop',
    city: 'Cupertino',
    state: 'CA',
    country: 'USA',
    zipcode: '95014',
  },
}

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`POST ${path} → ${res.status} ${await res.text()}`)
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function main() {
  console.log(`Seeding ${API} …`)

  for (const p of products) {
    const created = await post('/api/products', p)
    console.log(`  + product ${created?.id ?? '?'}  ${p.name}`)
  }

  // Register the demo customer WITH a password so it can log in. On a re-seed the
  // email already exists and register returns 409 — fall back to looking it up.
  let demo
  try {
    const res = await post('/api/auth/register', demoUser)
    demo = res.user
  } catch {
    const users = await fetch(`${API}/api/users`).then((r) => r.json())
    demo = users.find((u) => u.email === demoUser.email)
  }
  console.log(`  + user ${demo?.id ?? '?'}  ${demoUser.firstName} ${demoUser.lastName}`)

  console.log('\nDone.')
  console.log(`Demo login:  ${demoUser.email}  /  ${demoUser.password}`)
  console.log('Open the storefront, Sign in with those credentials, and shop.')
}

main().catch((e) => {
  console.error('\nSeed failed:', e.message)
  console.error('Is the Spring Boot app running on', API, '?')
  process.exit(1)
})
