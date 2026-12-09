import { describe, expect, it } from 'vitest';
import { EMBEDS } from '@/pages/embed';
import { EMBED_SLUGS } from './embed-slugs';

describe('EMBED_SLUGS', () => {
  it('liste exactement les outils du shell /embed', () => {
    expect([...EMBED_SLUGS].sort()).toEqual(Object.keys(EMBEDS).sort());
  });
});
