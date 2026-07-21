export interface GroupMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'member';
}

export interface ExpenseGroup {
  id: string;
  name: string;
  createdBy: string;
  members: GroupMember[];
  createdAt: string;
}

export interface AppSession {
  userId: string;
  name: string;
  email: string;
  groupId: string;
  groupName: string;
  role: 'owner' | 'member';
}

const SESSION_KEY = 'expense-app-session';
const GROUPS_KEY = 'expense-app-groups';

function uid(prefix = 'id') {
  return `${prefix}_${Math.random().toString(36).slice(2, 10)}`;
}

function loadStored<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function saveStored<T>(key: string, value: T) {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function getSession(): AppSession | null {
  return loadStored<AppSession | null>(SESSION_KEY, null);
}

export function saveSession(session: AppSession) {
  saveStored(SESSION_KEY, session);
}

export function clearSession() {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(SESSION_KEY);
}

export function getGroups(): ExpenseGroup[] {
  return loadStored<ExpenseGroup[]>(GROUPS_KEY, []);
}

export function getGroupById(groupId: string): ExpenseGroup | null {
  return getGroups().find((group) => group.id === groupId) ?? null;
}

export function addGroupMember(groupId: string, userName: string, email: string) {
  const groups = getGroups();
  const group = groups.find((item) => item.id === groupId);

  if (!group) {
    throw new Error('Group not found');
  }

  const existing = group.members.find(
    (member) => member.email.toLowerCase() === email.trim().toLowerCase()
  );

  if (existing) {
    return group;
  }

  group.members.push({
    id: uid('user'),
    name: userName.trim(),
    email: email.trim(),
    role: 'member',
  });

  saveStored(GROUPS_KEY, groups);
  return group;
}

export function createGroup(groupName: string, userName: string, email: string) {
  const userId = uid('user');
  const groupId = uid('group');
  const group: ExpenseGroup = {
    id: groupId,
    name: groupName.trim(),
    createdBy: userId,
    members: [{ id: userId, name: userName.trim(), email: email.trim(), role: 'owner' }],
    createdAt: new Date().toISOString(),
  };

  const groups = getGroups();
  groups.push(group);
  saveStored(GROUPS_KEY, groups);

  const session: AppSession = {
    userId,
    name: userName.trim(),
    email: email.trim(),
    groupId,
    groupName: group.name,
    role: 'owner',
  };

  saveSession(session);
  return { group, session };
}

export function joinGroup(groupId: string, userName: string, email: string, isMemberAdd = false) {
  const groups = getGroups();
  const group = groups.find((item) => item.id === groupId);

  if (!group) {
    throw new Error('Group not found');
  }

  const existing = group.members.find((member) => member.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    const session: AppSession = {
      userId: existing.id,
      name: existing.name,
      email: existing.email,
      groupId: group.id,
      groupName: group.name,
      role: existing.role,
    };
    saveSession(session);
    return { group, session };
  }

  const userId = uid('user');
  group.members.push({ id: userId, name: userName.trim(), email: email.trim(), role: 'member' });
  saveStored(GROUPS_KEY, groups);

  if (!isMemberAdd) {
    const session: AppSession = {
      userId,
      name: userName.trim(),
      email: email.trim(),
      groupId: group.id,
      groupName: group.name,
      role: 'member',
    };

    saveSession(session);
    return { group, session };
  }

  return { group, session: null as unknown as AppSession };
}
