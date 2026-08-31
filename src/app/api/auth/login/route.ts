import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { loginSchema } from "@/lib/validation";
import { verifyPassword, createJwtToken, checkRateLimit, sanitizeObject } from "@/lib/security";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const rateLimit = checkRateLimit(`login_${ip}`, 10, 60000);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: "Terlalu banyak percobaan login. Harap tunggu 1 menit demi keamanan depot." },
        { status: 429 }
      );
    }

    const rawBody = await req.json();
    const sanitized = sanitizeObject(rawBody);
    const parsed = loginSchema.safeParse(sanitized);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Input login tidak valid" },
        { status: 400 }
      );
    }

    const { username, password } = parsed.data;

    const userList = await db.select().from(users).where(eq(users.username, username)).limit(1);
    const user = userList[0];

    if (!user) {
      return NextResponse.json(
        { error: "Username atau kata sandi tidak sesuai" },
        { status: 401 }
      );
    }

    const passwordMatch = await verifyPassword(password, user.passwordHash);
    if (!passwordMatch) {
      return NextResponse.json(
        { error: "Username atau kata sandi tidak sesuai" },
        { status: 401 }
      );
    }

    const token = await createJwtToken({
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
    });

    const response = NextResponse.json({
      success: true,
      message: `Selamat datang, ${user.name}!`,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name,
      },
      token,
    });

    // Set Secure HTTP-Only Cookie
    response.cookies.set("rimbi_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60, // 1 day
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { error: "Terjadi kesalahan internal server" },
      { status: 500 }
    );
  }
}
