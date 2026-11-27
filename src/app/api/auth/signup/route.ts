import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createSession, sessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const residenceCountry = String(body.residenceCountry ?? "IE");
    if (!name || name.length > 80 || !email.includes("@") || password.length < 8) {
      return NextResponse.json(
        { error: "Enter your name, a valid email, and a password of 8+ characters." },
        { status: 400 },
      );
    }
    if (!/^[A-Z]{2}$/.test(residenceCountry)) {
      return NextResponse.json({ error: "Choose a valid country." }, { status: 400 });
    }
    const passwordHash = await bcrypt.hash(password, 12);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, residenceCountry },
      select: { id: true, name: true, email: true },
    });
    const token = await createSession(user);
    const response = NextResponse.json({ user });
    response.cookies.set(sessionCookie(token));
    return response;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "An account with that email already exists." },
        { status: 409 },
      );
    }
    return NextResponse.json({ error: "Could not create your account." }, { status: 500 });
  }
}
