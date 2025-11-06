/**
 * Users API Endpoint
 * GET /api/users - Get all user profiles
 */

import { NextResponse } from 'next/server';
import { getDatabase } from '@/lib/db';
import type { UserProfile } from '@/lib/types';

export async function GET() {
  try {
    const db = getDatabase();

    const stmt = db.prepare('SELECT * FROM user_profiles ORDER BY userId');
    const users = stmt.all() as UserProfile[];

    return NextResponse.json({
      success: true,
      users,
    });
  } catch (error) {
    console.error('Users API error:', error);

    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      },
      { status: 500 }
    );
  }
}
