import { NextRequest, NextResponse } from 'next/server';

export async function GET(_req: NextRequest) {
  return NextResponse.json({ message: 'Group management is handled in the dashboard UI.' });
}

export async function POST() {
  return NextResponse.json({ message: 'Group management is handled in the dashboard UI.' });
}
