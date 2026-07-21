import { Expense } from '@/types/expense';

const APPS_SCRIPT_URL = process.env.APP_SCRIPT_WEB_APP_URL;

function getAppsScriptUrl(): string {
  if (!APPS_SCRIPT_URL) {
    throw new Error('Missing APP_SCRIPT_WEB_APP_URL in .env.local');
  }
  return APPS_SCRIPT_URL;
}

function buildAppsScriptUrl(groupId?: string) {
  const url = new URL(getAppsScriptUrl());
  if (groupId) {
    url.searchParams.set('groupId', groupId);
  }
  return url;
}

async function requestAppsScript(init?: RequestInit, groupId?: string) {
  const response = await fetch(buildAppsScriptUrl(groupId), {
    ...init,
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
      ...(init?.headers || {}),
    },
  });

  const text = await response.text();
  let data: any = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = { raw: text };
  }

  if (!response.ok) {
    const detail = data?.error || data?.raw || `status ${response.status}`;
    throw new Error(`Apps Script request failed: ${detail}`);
  }

  return data;
}

export async function getExpenses(groupId?: string): Promise<Expense[]> {
  if (!groupId) {
    throw new Error('A group is required to load expenses');
  }

  const data = await requestAppsScript({ method: 'GET' }, groupId);
  return data.expenses || [];
}

export async function addExpense(
  expense: Omit<Expense, 'id'>,
  groupId?: string
): Promise<Expense> {
  if (!groupId) {
    throw new Error('A group is required to save expenses');
  }

  const data = await requestAppsScript(
    {
      method: 'POST',
      body: new URLSearchParams({
        action: 'create',
        groupId: groupId || '',
        date: expense.date,
        name: expense.name,
        purpose: expense.purpose,
        modeOfPayment: expense.modeOfPayment,
        amount: String(expense.amount),
      }).toString(),
    },
    groupId
  );

  if (data.error) {
    throw new Error(data.error);
  }

  return data.expense;
}

export async function deleteExpense(id: string, groupId?: string): Promise<void> {
  if (!groupId) {
    throw new Error('A group is required to delete expenses');
  }

  const data = await requestAppsScript(
    {
      method: 'POST',
      body: new URLSearchParams({ action: 'delete', id, groupId: groupId || '' }).toString(),
    },
    groupId
  );

  if (data.error) {
    throw new Error(data.error);
  }
}
