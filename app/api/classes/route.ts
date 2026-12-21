import { NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { apiError } from '@/lib/api';

export async function GET() {
  try {
    const supabase = getServerSupabase();
    const { data, error } = await supabase.from('classes').select('id, name').order('sort_order');
    if (error) throw error;
    return NextResponse.json({ classes: data });
  } catch (error) {
    return apiError(error);
  }
}
