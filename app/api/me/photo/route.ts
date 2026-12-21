import { NextRequest, NextResponse } from 'next/server';
import { getServerSupabase } from '@/lib/supabase/server';
import { getSessionStudentId } from '@/lib/session';
import { POLICY } from '@/lib/policy';
import { apiError } from '@/lib/api';

const BUCKET = 'profile-photos';

/**
 * 프로필 사진 업로드 (Supabase Storage 버킷 profile-photos).
 * 버킷이 없으면 bucket_not_configured 로 안내합니다.
 * 버킷 생성 SQL은 supabase/schema.sql 하단 주석과 README를 참고하세요.
 */
export async function POST(request: NextRequest) {
  try {
    const studentId = await getSessionStudentId();
    if (!studentId) return NextResponse.json({ error: '로그인이 필요합니다.', code: 'guest' }, { status: 401 });
    const form = await request.formData();
    const file = form.get('photo');
    if (!(file instanceof File)) {
      return NextResponse.json({ error: '사진 파일이 필요합니다.', code: 'no_file' }, { status: 400 });
    }
    if (file.size > POLICY.profilePhotoMaxBytes) {
      return NextResponse.json({ error: '사진이 너무 큽니다.', code: 'photo_too_big' }, { status: 400 });
    }
    if (!/^image\/(png|jpeg|webp|gif)$/.test(file.type)) {
      return NextResponse.json({ error: '이미지 파일만 올릴 수 있습니다.', code: 'bad_type' }, { status: 400 });
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    if (!isImageBytes(bytes, file.type)) {
      return NextResponse.json({ error: '이미지 파일만 올릴 수 있습니다.', code: 'bad_type' }, { status: 400 });
    }
    const supabase = getServerSupabase();
    const ext = file.type.split('/')[1].replace('jpeg', 'jpg');
    const path = `${studentId}/${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType: file.type, upsert: true });
    if (uploadError) {
      const msg = uploadError.message.toLowerCase();
      if (msg.includes('bucket') || msg.includes('not found')) {
        return NextResponse.json(
          { error: '사진 저장소(버킷)가 아직 설정되지 않았습니다.', code: 'bucket_not_configured' },
          { status: 501 },
        );
      }
      throw uploadError;
    }
    const { data: publicUrl } = supabase.storage.from(BUCKET).getPublicUrl(path);
    // profile_photo_url 컬럼이 없는 DB면 업로드는 됐지만 연결 저장은 건너뜁니다.
    const { error: updateError } = await supabase
      .from('students').update({ profile_photo_url: publicUrl.publicUrl }).eq('id', studentId);
    return NextResponse.json({
      photoUrl: publicUrl.publicUrl,
      linked: !updateError,
      ...(updateError ? { warning: 'schema.sql을 다시 실행하면 사진이 프로필에 연결됩니다.' } : {}),
    });
  } catch (error) {
    return apiError(error);
  }
}

/** 확장자·MIME 위조 방지: 파일 앞부분 시그니처를 확인합니다. */
function isImageBytes(b: Uint8Array, type: string): boolean {
  const starts = (...sig: number[]) => sig.every((v, i) => b[i] === v);
  switch (type) {
    case 'image/png': return starts(0x89, 0x50, 0x4e, 0x47);
    case 'image/jpeg': return starts(0xff, 0xd8, 0xff);
    case 'image/gif': return starts(0x47, 0x49, 0x46, 0x38);
    case 'image/webp':
      return starts(0x52, 0x49, 0x46, 0x46) && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50;
    default: return false;
  }
}
