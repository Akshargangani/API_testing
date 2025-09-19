import { test, expect } from '@playwright/test';

// 1. GET /api/companies/count
test.describe('GET /api/companies/count', () => {
  test('returns total count without filters', async ({ request }) => {
    const res = await request.get('/api/companies/count');
    expect(res.ok()).toBeTruthy();
    const data = await res.json();
    expect(data).toHaveProperty('total');
  });

  test('returns smaller count when filtering by name', async ({ request }) => {
    const res = await request.get('/api/companies/count?name=Google');
    const data = await res.json();
    expect(data.total).toBeLessThanOrEqual(1);
  });

  test('returns 0 for non-existing company', async ({ request }) => {
    const res = await request.get('/api/companies/count?name=XYZ_NOT_EXIST');
    const data = await res.json();
    expect(data.total).toBe(0);
  });
});

// 2. GET /api/companies/top-paid
test.describe('GET /api/companies/top-paid', () => {
  test('returns 5 items by default', async ({ request }) => {
    const res = await request.get('/api/companies/top-paid');
    const data = await res.json();
    expect(data.length).toBeLessThanOrEqual(5);
  });

  test('is sorted in descending order by salaryBand.base', async ({ request }) => {
    const res = await request.get('/api/companies/top-paid');
    const data = await res.json();
    for (let i = 1; i < data.length; i++) {
      expect(data[i - 1].salaryBand.base).toBeGreaterThanOrEqual(data[i].salaryBand.base);
    }
  });

  test('limit parameter works', async ({ request }) => {
    const res = await request.get('/api/companies/top-paid?limit=10');
    const data = await res.json();
    expect(data.length).toBeLessThanOrEqual(10);
  });
});

// 3. GET /api/companies/by-skill/:skill
test.describe('GET /api/companies/by-skill/:skill', () => {
  test('returns companies with given skill', async ({ request }) => {
    const res = await request.get('/api/companies/by-skill/DSA');
    const data = await res.json();
    expect(data.every((c) => c.hiringCriteria.skills.includes('DSA'))).toBeTruthy();
  });

  test('works case-insensitively', async ({ request }) => {
    const res1 = await request.get('/api/companies/by-skill/DSA');
    const res2 = await request.get('/api/companies/by-skill/dsa');
    expect(await res1.json()).toEqual(await res2.json());
  });

  test('returns empty for non-existing skill', async ({ request }) => {
    const res = await request.get('/api/companies/by-skill/XYZ_SKILL');
    const data = await res.json();
    expect(data).toEqual([]);
  });
});

// 4. GET /api/companies/by-location/:location
test.describe('GET /api/companies/by-location/:location', () => {
  test('returns companies in given location', async ({ request }) => {
    const res = await request.get('/api/companies/by-location/Bangalore');
    const data = await res.json();
    expect(data.every((c) => c.location.toLowerCase() === 'bangalore')).toBeTruthy();
  });

  test('works case-insensitively', async ({ request }) => {
    const res1 = await request.get('/api/companies/by-location/Bangalore');
    const res2 = await request.get('/api/companies/by-location/bangalore');
    expect(await res1.json()).toEqual(await res2.json());
  });

  test('returns empty for non-existing location', async ({ request }) => {
    const res = await request.get('/api/companies/by-location/Atlantis');
    const data = await res.json();
    expect(data).toEqual([]);
  });
});

// 5. GET /api/companies/employee-range
test.describe('GET /api/companies/employee-range', () => {
  test('returns companies with employeeCount >= min', async ({ request }) => {
    const res = await request.get('/api/companies/employee-range?min=1000');
    const data = await res.json();
    expect(data.every((c) => c.employeeCount >= 1000)).toBeTruthy();
  });

  test('returns companies with employeeCount between min and max', async ({ request }) => {
    const res = await request.get('/api/companies/employee-range?min=1000&max=5000');
    const data = await res.json();
    expect(data.every((c) => c.employeeCount >= 1000 && c.employeeCount <= 5000)).toBeTruthy();
  });

  test('handles invalid input gracefully', async ({ request }) => {
    const res = await request.get('/api/companies/employee-range?min=abc');
    expect([200, 400]).toContain(res.status());
  });
});

// 6. GET /api/companies/benefit/:benefit
test.describe('GET /api/companies/benefit/:benefit', () => {
  test('returns companies with given benefit', async ({ request }) => {
    const res = await request.get('/api/companies/benefit/Insurance');
    const data = await res.json();
    expect(data.some((c) => c.benefits.join(' ').toLowerCase().includes('insurance'))).toBeTruthy();
  });

  test('works with partial match', async ({ request }) => {
    const res = await request.get('/api/companies/benefit/Insurance');
    const data = await res.json();
    expect(data.some((c) => c.benefits.includes('Health Insurance'))).toBeTruthy();
  });

  test('works case-insensitively', async ({ request }) => {
    const res1 = await request.get('/api/companies/benefit/Insurance');
    const res2 = await request.get('/api/companies/benefit/insurance');
    expect(await res1.json()).toEqual(await res2.json());
  });

  test('returns empty array if no company offers benefit', async ({ request }) => {
    const res = await request.get('/api/companies/benefit/FreeJet');
    const data = await res.json();
    expect(data).toEqual([]);
  });
});

