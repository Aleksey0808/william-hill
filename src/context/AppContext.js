import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();

const STORAGE_KEY = 'splitpay_app_data_v1';

const uid = () => `${Date.now()}_${Math.random().toString(16).slice(2)}`;

const safeNum = (v) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
};

const isString = (v) => typeof v === 'string';

const normalizeMembers = (members) => {
  // Поддерживает 2 формата:
  // 1) ['Alex', 'Maria']
  // 2) [{ id, name, contact }]
  if (!Array.isArray(members)) return [];

  if (members.length === 0) return [];

  // если массив строк
  if (typeof members[0] === 'string') {
    return members
      .map((m) => (isString(m) ? m.trim() : ''))
      .filter((m) => m.length > 0)
      .map((name) => ({
        id: uid(),
        name,
        contact: '',
      }));
  }

  // если массив объектов
  return members
    .map((m) => ({
      id: m?.id || uid(),
      name: isString(m?.name) ? m.name.trim() : '',
      contact: isString(m?.contact) ? m.contact : '',
    }))
    .filter((m) => m.name.length > 0);
};

const getMemberIdByName = (members, name) => {
  const m = (members || []).find((x) => (x?.name || '').toLowerCase() === (name || '').toLowerCase());
  return m?.id || null;
};

// Берём первую букву безопасно, чтобы не ловить "charAt is not a function"
export const safeInitial = (value, fallback = '?') => {
  if (typeof value === 'string' && value.length > 0) return value.charAt(0).toUpperCase();
  if (typeof value === 'object' && value && typeof value.name === 'string' && value.name.length > 0) {
    return value.name.charAt(0).toUpperCase();
  }
  return fallback;
};

const calcGroupStats = ({ groupId, groups, expenses, settlements }) => {
  const group = groups.find((g) => g.id === groupId);
  if (!group) return null;

  const groupMembers = normalizeMembers(group.members);

  const groupExpenses = (expenses || []).filter((e) => e.groupId === groupId);
  const groupSettlements = (settlements || []).filter((s) => s.groupId === groupId);

  const totalSpent = groupExpenses.reduce((sum, e) => sum + safeNum(e.amount), 0);

  // Считаем балансы на каждого участника
  const balanceByMember = {};
  groupMembers.forEach((m) => {
    balanceByMember[m.id] = 0;
  });

  const applyExpense = (exp) => {
    const amount = safeNum(exp.amount);
    const paidById = exp.paidById || getMemberIdByName(groupMembers, exp.paidByName);
    if (!paidById) return;

    balanceByMember[paidById] += amount;

    const split = exp.split || { type: 'equal', shares: [] };
    const type = split.type || 'equal';

    const membersCount = groupMembers.length || 1;

    if (type === 'equal') {
      const share = amount / membersCount;
      groupMembers.forEach((m) => {
        balanceByMember[m.id] -= share;
      });
      return;
    }

    // custom: shares = [{ memberId, amount }] или [{ memberId, percent }]
    if (type === 'custom') {
      const shares = Array.isArray(split.shares) ? split.shares : [];
      const hasAmount = shares.some((x) => Number.isFinite(Number(x.amount)));
      const hasPercent = shares.some((x) => Number.isFinite(Number(x.percent)));

      if (hasAmount) {
        shares.forEach((x) => {
          if (!x?.memberId) return;
          const s = safeNum(x.amount);
          balanceByMember[x.memberId] -= s;
        });
        return;
      }

      if (hasPercent) {
        shares.forEach((x) => {
          if (!x?.memberId) return;
          const p = safeNum(x.percent);
          const s = (amount * p) / 100;
          balanceByMember[x.memberId] -= s;
        });
        return;
      }

      // fallback -> equal
      const share = amount / membersCount;
      groupMembers.forEach((m) => {
        balanceByMember[m.id] -= share;
      });
      return;
    }

    // shares split: shares = [{ memberId, units }]
    if (type === 'shares') {
      const shares = Array.isArray(split.shares) ? split.shares : [];
      const totalUnits = shares.reduce((sum, x) => sum + safeNum(x.units), 0) || 1;

      shares.forEach((x) => {
        if (!x?.memberId) return;
        const units = safeNum(x.units);
        const s = (amount * units) / totalUnits;
        balanceByMember[x.memberId] -= s;
      });
      return;
    }
  };

  groupExpenses.forEach(applyExpense);

  // Применяем расчеты
  groupSettlements.forEach((s) => {
    const amount = safeNum(s.amount);
    const payerId = s.payerId;
    const receiverId = s.receiverId;
    if (!payerId || !receiverId) return;

    balanceByMember[payerId] -= amount;
    balanceByMember[receiverId] += amount;
  });

  // Обновляем суммы для "You"
  const you = groupMembers.find((m) => (m.name || '').toLowerCase() === 'you');
  const yourBalance = you ? safeNum(balanceByMember[you.id]) : 0;

  // Вычисление общего баланса для "you"
  let totalOwed = 0;
  let totalOwe = 0;

  if (yourBalance > 0) {
    totalOwed = yourBalance;
  } else {
    totalOwe = Math.abs(yourBalance);
  }

  const net = totalOwed - totalOwe;

  return {
    totalSpent,
    yourBalance,
    lastActivityISO: '',
    balanceByMember,
    totalOwed,
    totalOwe,
    net,
  };
};


export const AppProvider = ({ children }) => {
  const [groups, setGroups] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [settlements, setSettlements] = useState([]);
  const [activities, setActivities] = useState([]);

  // load
  useEffect(() => {
    const load = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (!raw) return;

        const parsed = JSON.parse(raw);

        setGroups(Array.isArray(parsed.groups) ? parsed.groups : []);
        setExpenses(Array.isArray(parsed.expenses) ? parsed.expenses : []);
        setSettlements(Array.isArray(parsed.settlements) ? parsed.settlements : []);
        setActivities(Array.isArray(parsed.activities) ? parsed.activities : []);
      } catch (e) {
        console.log('Error loading AppContext:', e);
        setGroups([]);
        setExpenses([]);
        setSettlements([]);
        setActivities([]);
      }
    };

    load();
  }, []);

  // save
  useEffect(() => {
    const save = async () => {
      try {
        const payload = JSON.stringify({
          groups,
          expenses,
          settlements,
          activities,
        });
        await AsyncStorage.setItem(STORAGE_KEY, payload);
      } catch (e) {
        console.log('Error saving AppContext:', e);
      }
    };
    save();
  }, [groups, expenses, settlements, activities]);

  // ---------- ACTIVITIES ----------
  const addActivity = (activity) => {
    const a = {
      id: uid(),
      createdAt: new Date().toISOString(),
      type: activity?.type || 'expense', // expense | settlement
      user: activity?.user || 'You',
      action: activity?.action || 'added', // added | settled | deleted | updated
      item: activity?.item || '',
      amount: safeNum(activity?.amount),
      time: activity?.time || '', // можешь заполнить потом UI-логикой
      groupId: activity?.groupId || '',
      group: activity?.group || '',
      date: activity?.date || new Date().toISOString().slice(0, 10),
    };

    setActivities((prev) => [a, ...prev]);
    return a.id;
  };

  const deleteActivityByEntity = ({ entityType, entityId }) => {
    // entityType: 'expense' | 'settlement'
    setActivities((prev) =>
      prev.filter((a) => !(a.entityType === entityType && a.entityId === entityId))
    );
  };

  // ---------- GROUPS ----------
  const addGroup = (group) => {
    const newGroup = {
      id: uid(),
      createdAt: new Date().toISOString(),
      name: (group?.name || '').trim(),
      iconId: group?.iconId || 'travel',
      icon: group?.icon || null, // require(...)
      color: group?.color || null, // лучше массив цветов
      currency: group?.currency || 'USD',
      members: normalizeMembers(group?.members),
      notifications: !!group?.notifications,
      archived: !!group?.archived,
      totalSpent: 0,
      yourBalance: 0,
      lastActivityISO: '',
    };

    setGroups((prev) => [newGroup, ...prev]);

    addActivity({
      type: 'group',
      action: 'created',
      item: newGroup.name,
      amount: 0,
      groupId: newGroup.id,
      group: newGroup.name,
      entityType: 'group',
      entityId: newGroup.id,
    });

    return newGroup.id;
  };

  const editGroup = (groupId, updatedFields) => {
    setGroups((prev) =>
      prev.map((g) => {
        if (g.id !== groupId) return g;
        const merged = { ...g, ...updatedFields };
        if (updatedFields?.members) merged.members = normalizeMembers(updatedFields.members);
        return merged;
      })
    );

    addActivity({
      type: 'group',
      action: 'updated',
      item: 'Group details',
      amount: 0,
      groupId,
      group: updatedFields?.name || '',
      entityType: 'group',
      entityId: groupId,
    });
  };

  const archiveGroup = (groupId) => {
    setGroups((prev) => prev.map((g) => (g.id === groupId ? { ...g, archived: true } : g)));

    addActivity({
      type: 'group',
      action: 'archived',
      item: 'Group',
      amount: 0,
      groupId,
      entityType: 'group',
      entityId: groupId,
    });
  };

  const deleteGroup = (groupId) => {
    // удаляем группу + все связанные данные
    setGroups((prev) => prev.filter((g) => g.id !== groupId));
    setExpenses((prev) => prev.filter((e) => e.groupId !== groupId));
    setSettlements((prev) => prev.filter((s) => s.groupId !== groupId));

    setActivities((prev) => prev.filter((a) => a.groupId !== groupId));

    // можно ещё добавить activity "deleted group" — но она пропадёт вместе с groupId
  };

  // ---------- EXPENSES ----------
  const addExpense = (expense) => {
    const group = groups.find((g) => g.id === expense?.groupId);
    const members = normalizeMembers(group?.members);

    const fallbackPaidById = members[0]?.id || '';
    const fallbackPaidByName = members[0]?.name || 'You';
    const exp = {
      id: uid(),
      createdAt: new Date().toISOString(),
      groupId: expense?.groupId,
      title: (expense?.title || '').trim(),
      amount: safeNum(expense?.amount),
      paidById: expense?.paidById || fallbackPaidById,
      paidByName: expense?.paidByName || fallbackPaidByName,
      category: expense?.category || 'food',
      split: expense?.split || { type: 'equal', shares: [] },
      date: expense?.date || new Date().toISOString().slice(0, 10),
    };

    setExpenses((prev) => [exp, ...prev]);

    // activity
    const groupName = groups.find((g) => g.id === exp.groupId)?.name || '';
    addActivity({
      type: 'expense',
      user: exp.paidByName || 'You',
      action: 'added',
      item: exp.title,
      amount: exp.amount,
      groupId: exp.groupId,
      group: groupName,
      date: exp.date,
      entityType: 'expense',
      entityId: exp.id,
    });

    // пересчитать группу
    setGroups((prevGroups) => {
      const stats = calcGroupStats({
        groupId: exp.groupId,
        groups: prevGroups,
        expenses: [exp, ...expenses],
        settlements,
      });

      if (!stats) return prevGroups;

      return prevGroups.map((g) =>
        g.id === exp.groupId
          ? {
              ...g,
              totalSpent: stats.totalSpent,
              yourBalance: stats.yourBalance,
              lastActivityISO: stats.lastActivityISO,
            }
          : g
      );
    });

    return exp.id;
  };

  const editExpense = (expenseId, updatedFields) => {
    let targetGroupId = null;

    setExpenses((prev) =>
      prev.map((e) => {
        if (e.id !== expenseId) return e;
        targetGroupId = e.groupId;
        return { ...e, ...updatedFields };
      })
    );

    if (!targetGroupId) return;

    const groupName = groups.find((g) => g.id === targetGroupId)?.name || '';
    addActivity({
      type: 'expense',
      user: updatedFields?.paidByName || 'You',
      action: 'updated',
      item: updatedFields?.title || 'Expense',
      amount: safeNum(updatedFields?.amount),
      groupId: targetGroupId,
      group: groupName,
      entityType: 'expense',
      entityId: expenseId,
    });

    // пересчет
    setGroups((prevGroups) => {
      const stats = calcGroupStats({
        groupId: targetGroupId,
        groups: prevGroups,
        expenses,
        settlements,
      });

      if (!stats) return prevGroups;

      return prevGroups.map((g) =>
        g.id === targetGroupId
          ? {
              ...g,
              totalSpent: stats.totalSpent,
              yourBalance: stats.yourBalance,
              lastActivityISO: stats.lastActivityISO,
            }
          : g
      );
    });
  };

  const deleteExpense = (expenseId) => {
    const exp = expenses.find((e) => e.id === expenseId);
    if (!exp) return;

    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
    deleteActivityByEntity({ entityType: 'expense', entityId: expenseId });

    addActivity({
      type: 'expense',
      user: exp.paidByName || 'You',
      action: 'deleted',
      item: exp.title,
      amount: exp.amount,
      groupId: exp.groupId,
      group: groups.find((g) => g.id === exp.groupId)?.name || '',
      date: exp.date,
      entityType: 'expense',
      entityId: expenseId,
    });

    setGroups((prevGroups) => {
      const nextExpenses = expenses.filter((e) => e.id !== expenseId);

      const stats = calcGroupStats({
        groupId: exp.groupId,
        groups: prevGroups,
        expenses: nextExpenses,
        settlements,
      });

      if (!stats) return prevGroups;

      return prevGroups.map((g) =>
        g.id === exp.groupId
          ? {
              ...g,
              totalSpent: stats.totalSpent,
              yourBalance: stats.yourBalance,
              lastActivityISO: stats.lastActivityISO,
            }
          : g
      );
    });
  };

  // ---------- SETTLEMENTS ----------
  const addSettlement = (settlement) => {
    const s = {
      id: uid(),
      createdAt: new Date().toISOString(),
      groupId: settlement?.groupId,
      payerId: settlement?.payerId,
      receiverId: settlement?.receiverId,
      amount: safeNum(settlement?.amount),
      notes: settlement?.notes || '',
      method: settlement?.method || 'cash',
      date: settlement?.date || new Date().toISOString().slice(0, 10),
    };

    setSettlements((prev) => [s, ...prev]);

    const group = groups.find((g) => g.id === s.groupId);
    const members = normalizeMembers(group?.members);

    const payerName = members.find((m) => m.id === s.payerId)?.name || 'Someone';
    const receiverName = members.find((m) => m.id === s.receiverId)?.name || 'Someone';

    addActivity({
      type: 'settlement',
      user: payerName,
      action: 'settled',
      item: receiverName,
      amount: s.amount,
      groupId: s.groupId,
      group: group?.name || '',
      date: s.date,
      entityType: 'settlement',
      entityId: s.id,
    });

    setGroups((prevGroups) => {
      const stats = calcGroupStats({
        groupId: s.groupId,
        groups: prevGroups,
        expenses,
        settlements: [s, ...settlements],
      });

      if (!stats) return prevGroups;

      return prevGroups.map((g) =>
        g.id === s.groupId
          ? {
              ...g,
              totalSpent: stats.totalSpent,
              yourBalance: stats.yourBalance,
              lastActivityISO: stats.lastActivityISO,
            }
          : g
      );
    });

    return s.id;
  };

  const deleteSettlement = (settlementId) => {
    const s = settlements.find((x) => x.id === settlementId);
    if (!s) return;

    setSettlements((prev) => prev.filter((x) => x.id !== settlementId));
    deleteActivityByEntity({ entityType: 'settlement', entityId: settlementId });

    setGroups((prevGroups) => {
      const nextSettlements = settlements.filter((x) => x.id !== settlementId);

      const stats = calcGroupStats({
        groupId: s.groupId,
        groups: prevGroups,
        expenses,
        settlements: nextSettlements,
      });

      if (!stats) return prevGroups;

      return prevGroups.map((g) =>
        g.id === s.groupId
          ? {
              ...g,
              totalSpent: stats.totalSpent,
              yourBalance: stats.yourBalance,
              lastActivityISO: stats.lastActivityISO,
            }
          : g
      );
    });
  };

  // --------- Settlements ---------//
  const getGroupStats = (groupId) => {
  return calcGroupStats({
    groupId,
    groups,
    expenses,
    settlements,
  });
};

const getSettlementSuggestions = (groupId) => {
  const stats = getGroupStats(groupId);
  if (!stats) return [];

  const group = groups.find((g) => g.id === groupId);
  const members = normalizeMembers(group?.members);

  const balances = members.map((m) => ({
    id: m.id,
    name: m.name,
    balance: safeNum(stats.balanceByMember?.[m.id]),
  }));

  // кредиторы (им должны): balance > 0
  const creditors = balances
    .filter((b) => b.balance > 0.0001)
    .sort((a, b) => b.balance - a.balance);

  // должники (они должны): balance < 0
  const debtors = balances
    .filter((b) => b.balance < -0.0001)
    .map((b) => ({ ...b, balance: Math.abs(b.balance) }))
    .sort((a, b) => b.balance - a.balance);

  const result = [];

  let i = 0;
  let j = 0;

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i];
    const creditor = creditors[j];

    const amount = Math.min(debtor.balance, creditor.balance);

    if (amount > 0.0001) {
      // Под формат BalanceRow:
      // debtor -> owes creditor
      result.push({
        name: debtor.name,
        owe: creditor.name,
        amount: Number(amount.toFixed(2)),
      });
    }

    debtor.balance -= amount;
    creditor.balance -= amount;

    if (debtor.balance <= 0.0001) i += 1;
    if (creditor.balance <= 0.0001) j += 1;
  }

  return result;
};

const getTotalsForGroup = (groupId) => {
  const stats = getGroupStats(groupId);
  if (!stats) {
    return { totalOwed: 0, totalOwe: 0, net: 0 };
  }

  const group = groups.find((g) => g.id === groupId);
  const members = normalizeMembers(group?.members);

  const you = members.find((m) => (m.name || '').toLowerCase() === 'you');
  if (!you) {
    return { totalOwed: 0, totalOwe: 0, net: 0 };
  }

  const youBalance = safeNum(stats.balanceByMember?.[you.id]);

  // если баланс > 0 — тебе должны
  // если баланс < 0 — ты должен
  const totalOwed = youBalance > 0 ? youBalance : 0;
  const totalOwe = youBalance < 0 ? Math.abs(youBalance) : 0;

  return {
    totalOwed: Number(totalOwed.toFixed(2)),
    totalOwe: Number(totalOwe.toFixed(2)),
    net: Number((totalOwed - totalOwe).toFixed(2)),
  };
};

const getSpendingChartData = (groupId) => {
  const items = (expenses || []).filter((e) => e.groupId === groupId);

  // monthKey = '2026-01'
  const byMonth = {};

  items.forEach((e) => {
    const iso = e?.date || e?.createdAt || new Date().toISOString();
    const d = new Date(iso);

    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

    if (!byMonth[key]) byMonth[key] = 0;
    byMonth[key] += safeNum(e.amount);
  });

  const sortedKeys = Object.keys(byMonth).sort(); // по времени

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  return sortedKeys.map((key) => {
    const [year, mm] = key.split('-');
    const idx = Number(mm) - 1;

    return {
      month: monthNames[idx],   // если хочешь можно сделать "Jan 2026"
      amount: Number(byMonth[key].toFixed(2)),
    };
  });
};

  // ---------- SELECTORS ----------
  const getGroupById = (groupId) => groups.find((g) => g.id === groupId);

  const getExpensesByGroup = (groupId) => (expenses || []).filter((e) => e.groupId === groupId);

  const getSettlementsByGroup = (groupId) => (settlements || []).filter((s) => s.groupId === groupId);

  const value = useMemo(
    () => ({
      groups,
      expenses,
      settlements,
      activities,

      addActivity,

      addGroup,
      editGroup,
      deleteGroup,
      archiveGroup,

      addExpense,
      editExpense,
      deleteExpense,

      addSettlement,
      deleteSettlement,

      getGroupById,
      getExpensesByGroup,
      getSettlementsByGroup,

      getGroupStats,
      getSettlementSuggestions,
      getTotalsForGroup,
      getSpendingChartData,

    }),
    [groups, expenses, settlements, activities]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => useContext(AppContext);
