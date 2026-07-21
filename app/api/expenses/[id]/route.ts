import { NextRequest, NextResponse } from 'next/server';
import { deleteExpense } from '@/lib/sheets';

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const groupId = req.nextUrl.searchParams.get('groupId') || '';
    if (!groupId) {
      return NextResponse.json({ error: 'Group id is required' }, { status: 400 });
    }

    await deleteExpense(id, groupId);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
