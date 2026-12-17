import 'dotenv/config';
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { createApp } from './app.js';
import { prisma } from './lib/prisma.js';

async function withServer(fn: (baseUrl: string) => Promise<void>) {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address();
  const port = typeof address === 'object' && address ? address.port : 0;
  try {
    await fn(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve) => server.close(() => resolve()));
  }
}

describe('VELORA Auth, RBAC & Admin Integration Tests', () => {
  it('blocks unauthenticated access to /api/auth/me, /api/products, /api/collections, and /api/admin/overview with 401', async () => {
    await withServer(async (baseUrl) => {
      const meRes = await fetch(`${baseUrl}/api/auth/me`);
      assert.equal(meRes.status, 401);

      const prodRes = await fetch(`${baseUrl}/api/products`);
      assert.equal(prodRes.status, 401);

      const colRes = await fetch(`${baseUrl}/api/collections`);
      assert.equal(colRes.status, 401);

      const adminRes = await fetch(`${baseUrl}/api/admin/overview`);
      assert.equal(adminRes.status, 401);
    });
  });

  it('validates registration & login payloads with 400 on invalid input', async () => {
    await withServer(async (baseUrl) => {
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'A', email: 'not-an-email', password: '123' }),
      });
      assert.equal(regRes.status, 400);

      const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'bad', password: '' }),
      });
      assert.equal(loginRes.status, 400);
    });
  });

  it('enforces USER role on signup, prevents duplicate email, blocks admin routes (403), supports password reset, and enforces admin suspension + audit logs', async () => {
    await withServer(async (baseUrl) => {
      const testEmail = `test.${Date.now()}@example.com`;
      const adminEmail = `test.admin.${Date.now()}@example.com`;
      const adminPassword = `Adm!${crypto.randomBytes(8).toString('hex')}`;
      const adminHash = await bcrypt.hash(adminPassword, 10);

      const ephemeralAdmin = await prisma.user.create({
        data: {
          email: adminEmail,
          passwordHash: adminHash,
          name: 'Ephemeral Test Admin',
          role: UserRole.ADMIN,
          isActive: true,
        },
      });

      try {
        // 1. Register (even if role: ADMIN is injected, server must assign USER and authenticate immediately)
        const regRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test Client',
            email: testEmail,
            password: 'Password123',
            role: 'ADMIN',
          }),
        });
        assert.equal(regRes.status, 201);
        const regData = (await regRes.json()) as {
          user: { id: string; role: string; isActive: boolean };
          token: string;
        };
        assert.equal(regData.user.role, 'USER');
        assert.equal(regData.user.isActive, true);
        assert.ok(regData.token);

        // 2. Newly registered user can immediately access protected endpoints
        const meRes = await fetch(`${baseUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${regData.token}` },
        });
        assert.equal(meRes.status, 200);

        // 3. Duplicate registration returns 409
        const dupRes = await fetch(`${baseUrl}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test Client',
            email: testEmail,
            password: 'Password123',
          }),
        });
        assert.equal(dupRes.status, 409);

        // 4. USER cannot access /api/admin/overview -> 403
        const forbiddenRes = await fetch(`${baseUrl}/api/admin/overview`, {
          headers: { Authorization: `Bearer ${regData.token}` },
        });
        assert.equal(forbiddenRes.status, 403);

        // 5. Forgot & reset password
        const forgotRes = await fetch(`${baseUrl}/api/auth/forgot-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: testEmail }),
        });
        assert.equal(forgotRes.status, 200);
        const forgotData = (await forgotRes.json()) as { resetToken?: string };
        assert.ok(forgotData.resetToken);

        const resetRes = await fetch(`${baseUrl}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: forgotData.resetToken, password: 'NewPassword123' }),
        });
        assert.equal(resetRes.status, 200);

        // 6. Admin login & suspend user
        const adminLoginRes = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: adminEmail, password: adminPassword }),
        });
        assert.equal(adminLoginRes.status, 200);
        const adminData = (await adminLoginRes.json()) as { user: { role: string }; token: string };
        assert.equal(adminData.user.role, 'ADMIN');

        const suspendRes = await fetch(`${baseUrl}/api/admin/users/${regData.user.id}/status`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${adminData.token}`,
          },
          body: JSON.stringify({ isActive: false }),
        });
        assert.equal(suspendRes.status, 200);

        // 7. Suspended user is blocked from login (403) and existing token (403)
        const suspendedMe = await fetch(`${baseUrl}/api/auth/me`, {
          headers: { Authorization: `Bearer ${regData.token}` },
        });
        assert.equal(suspendedMe.status, 403);

        const suspendedLogin = await fetch(`${baseUrl}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: testEmail, password: 'NewPassword123' }),
        });
        assert.equal(suspendedLogin.status, 403);

        // 8. Admin audit logs record the suspension, then clean up test user
        const logsRes = await fetch(`${baseUrl}/api/admin/audit-logs`, {
          headers: { Authorization: `Bearer ${adminData.token}` },
        });
        assert.equal(logsRes.status, 200);
        const logsData = (await logsRes.json()) as { logs: { action: string; targetId: string }[] };
        assert.ok(logsData.logs.some((l) => l.action === 'USER_SUSPENDED' && l.targetId === regData.user.id));

        const delRes = await fetch(`${baseUrl}/api/admin/users/${regData.user.id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${adminData.token}` },
        });
        assert.equal(delRes.status, 200);
      } finally {
        await prisma.user.deleteMany({ where: { id: ephemeralAdmin.id } });
      }
    });
  });

  it('rejects unauthenticated checkout with 401 and validates authenticated checkout payload with 400 when cart is empty', async () => {
    await withServer(async (baseUrl) => {
      const unauthRes = await fetch(`${baseUrl}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'client@example.com',
          shippingAddress: '48 Mercer Street, NY',
          items: [],
        }),
      });
      assert.equal(unauthRes.status, 401);

      const testEmail = `chk.${Date.now()}@example.com`;
      const regRes = await fetch(`${baseUrl}/api/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Checkout Tester', email: testEmail, password: 'Password123' }),
      });
      assert.equal(regRes.status, 201);
      const { token, user } = (await regRes.json()) as { token: string; user: { id: string } };

      try {
        const res = await fetch(`${baseUrl}/api/orders`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            email: testEmail,
            shippingAddress: '48 Mercer Street, NY',
            items: [],
          }),
        });
        assert.equal(res.status, 400);
      } finally {
        await prisma.user.deleteMany({ where: { id: user.id } });
      }
    });
  });
});
