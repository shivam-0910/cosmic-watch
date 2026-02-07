import { NextRequest, NextResponse } from 'next/server';
import * as fs from 'fs';
import * as path from 'path';
import * as crypto from 'crypto';

const DB_FILE = path.join(process.cwd(), 'data', 'users.json');

function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password).digest('hex');
}

function ensureDbFile() {
  const dir = path.dirname(DB_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.writeFileSync(DB_FILE, JSON.stringify([]));
  }
}

function getUsers() {
  ensureDbFile();
  const data = fs.readFileSync(DB_FILE, 'utf-8');
  return JSON.parse(data);
}

function saveUsers(users: any[]) {
  ensureDbFile();
  fs.writeFileSync(DB_FILE, JSON.stringify(users, null, 2));
}

export async function POST(request: NextRequest) {
  try {
    const { email, password, name } = await request.json();

    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, password, and name are required' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      );
    }

    const users = getUsers();
    const userExists = users.some((u: any) => u.email === email);

    if (userExists) {
      return NextResponse.json(
        { error: 'User already exists' },
        { status: 400 }
      );
    }

    const newUser = {
      id: crypto.randomUUID(),
      email,
      password: hashPassword(password),
      name,
      createdAt: new Date().toISOString(),
    };

    users.push(newUser);
    saveUsers(users);

    const response = NextResponse.json(
      { 
        message: 'User created successfully',
        user: { id: newUser.id, email: newUser.email, name: newUser.name }
      },
      { status: 201 }
    );

    // Set session cookie
    response.cookies.set({
      name: 'auth_session',
      value: newUser.id,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (error) {
    console.error('Signup error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
