import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  findUserByEmail,
  createUser,
  ensureDatabaseSeeded,
} from "@/lib/db";
import {
  hashPassword,
  verifyPassword,
  createSessionToken,
  getCurrentUser,
  COOKIE_NAME,
} from "@/lib/auth";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;
  const cookieStore = await cookies();

  if (action === "register") {
    try {
      const body = await req.json();
      const { email, password, name } = body;

      if (!email || !password || !name) {
        return NextResponse.json(
          { error: "Nama, email, dan password wajib diisi." },
          { status: 400 }
        );
      }

      if (password.length < 6) {
        return NextResponse.json(
          { error: "Password minimal 6 karakter." },
          { status: 400 }
        );
      }

      const existingUser = await findUserByEmail(email);
      if (existingUser) {
        return NextResponse.json(
          { error: "Email sudah terdaftar. Silakan login." },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(password);
      const user = await createUser({
        email,
        name,
        passwordHash,
      });

      const token = await createSessionToken({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60, // 30 days
      });

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch (err) {
      console.error("Register error:", err);
      return NextResponse.json(
        { error: "Gagal mendaftarkan akun." },
        { status: 500 }
      );
    }
  }

  if (action === "login") {
    try {
      const body = await req.json();
      const { email, password } = body;

      if (!email || !password) {
        return NextResponse.json(
          { error: "Email dan password wajib diisi." },
          { status: 400 }
        );
      }

      const user = await findUserByEmail(email);
      if (!user) {
        return NextResponse.json(
          { error: "Email atau password salah." },
          { status: 401 }
        );
      }

      const isValid = await verifyPassword(password, user.passwordHash);
      if (!isValid) {
        return NextResponse.json(
          { error: "Email atau password salah." },
          { status: 401 }
        );
      }

      const token = await createSessionToken({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 30 * 24 * 60 * 60,
      });

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch (err) {
      console.error("Login error:", err);
      return NextResponse.json(
        { error: "Gagal memproses login." },
        { status: 500 }
      );
    }
  }

  if (action === "demo") {
    try {
      // Demo login: automatically ensure demo account exists
      const demoEmail = "demo@abiyamf.my.id";
      let user = await findUserByEmail(demoEmail);

      if (!user) {
        const passwordHash = await hashPassword("demo-password-2026");
        user = await createUser({
          email: demoEmail,
          name: "Abiya Makruf (Demo)",
          passwordHash,
        });
      }

      await ensureDatabaseSeeded(user.id);

      const token = await createSessionToken({
        id: user.id,
        email: user.email,
        name: user.name,
      });

      cookieStore.set(COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });

      return NextResponse.json({
        user: { id: user.id, email: user.email, name: user.name },
      });
    } catch (err) {
      console.error("Demo login error:", err);
      return NextResponse.json(
        { error: "Gagal memulai sesi demo." },
        { status: 500 }
      );
    }
  }

  if (action === "logout") {
    cookieStore.delete(COOKIE_NAME);
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: "Action tidak valid." }, { status: 400 });
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ action: string }> }
) {
  const { action } = await params;

  if (action === "me") {
    const user = await getCurrentUser();
    return NextResponse.json({ user });
  }

  return NextResponse.json({ error: "Action tidak valid." }, { status: 400 });
}
