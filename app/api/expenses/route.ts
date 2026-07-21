import { NextRequest, NextResponse } from 'next/server';
import { getExpenses, addExpense } from '@/lib/sheets';

export async function GET(req: NextRequest) {
  try {
    const groupId = req.nextUrl.searchParams.get('groupId') || '';
    if (!groupId) {
      return NextResponse.json({ error: 'Group id is required' }, { status: 400 });
    }

    const expenses = await getExpenses(groupId);
    return NextResponse.json({ expenses });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { date, name, purpose, modeOfPayment, amount, groupId } = body;

    if (!groupId) {
      return NextResponse.json({ error: 'Group id is required' }, { status: 400 });
    }

    if (!date || !name || !purpose || !modeOfPayment || !amount) {
      return NextResponse.json(
        { error: 'All fields are required' },
        { status: 400 }
      );
    }

    const expense = await addExpense(
      {
        date,
        name,
        purpose,
        modeOfPayment,
        amount: parseFloat(amount),
      },
      groupId
    );

    return NextResponse.json({ expense }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
