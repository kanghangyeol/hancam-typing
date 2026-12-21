import type { SupabaseClient } from '@supabase/supabase-js';

/** 코인을 더합니다. 동시에 저장해도 덮어쓰지 않게 잔액이 그대로일 때만 바꾸고, 아니면 다시 읽어 시도합니다. */
export async function addCoins(db: SupabaseClient, studentId: string, amount: number, minLevel = 0): Promise<void> {
  for (let attempt = 0; attempt < 4; attempt++) {
    const { data: s } = await db.from('students').select('coins, level').eq('id', studentId).single();
    if (!s) return;
    const { data: done } = await db.from('students')
      .update({ coins: s.coins + amount, level: Math.max(s.level, minLevel) })
      .eq('id', studentId).eq('coins', s.coins).select('id');
    if (done?.length) return;
  }
}
