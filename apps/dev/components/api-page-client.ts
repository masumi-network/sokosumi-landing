'use client';

import { defineClientConfig } from 'fumadocs-openapi/ui/client';
import { mediaAdapters } from '@/lib/media-adapters';

// Adapters are functions, so the browser playground needs its own copy.
export default defineClientConfig({ mediaAdapters });
