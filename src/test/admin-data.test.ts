import { describe, expect, it } from 'vitest';
import { getDriveDownloadUrl } from '@/integrations/supabase/admin-database';
import { getCurrentMonthKey, getRecentMonthKeys } from '@/lib/admin-date';
import { buildCommunityShareText } from '@/data/communityShare';

describe('admin catalog helpers', () => {
  it('converts common Google Drive file links to direct download URLs', () => {
    expect(getDriveDownloadUrl('https://drive.google.com/file/d/abc123/view?usp=sharing'))
      .toBe('https://drive.google.com/uc?export=download&id=abc123');
    expect(getDriveDownloadUrl('https://drive.google.com/open?id=xyz789'))
      .toBe('https://drive.google.com/uc?export=download&id=xyz789');
  });

  it('keeps direct links unchanged', () => {
    const directLink = 'https://example.com/pattern.pdf';
    expect(getDriveDownloadUrl(directLink)).toBe(directLink);
  });

  it('calculates the current and previous month across a year boundary', () => {
    const january = new Date(2026, 0, 10);
    expect(getCurrentMonthKey(january)).toBe('2026-01');
    expect(getRecentMonthKeys(january)).toEqual(['2026-01', '2025-12']);
  });

  it('includes the club name and post link in share-ready copy', () => {
    const text = buildCommunityShareText('Minha criação de hoje', 'https://clube.example/comunidade#post-1');
    expect(text).toContain('Clube de Moldes');
    expect(text).toContain('https://clube.example/comunidade#post-1');
  });
});
