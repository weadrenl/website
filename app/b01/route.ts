import HOME from '@/lib/batch01/home.html';
import { describe, getCollection } from '@/lib/batch01/api';
import { homePage } from '@/lib/batch01/render';
import { MODE, html } from '@/lib/batch01/page';

// The home page: next.config.mjs serves this at /. Prices and stock come from the shop backend, re-checked at most once a minute.
export const dynamic = 'force-static';
export const revalidate = 60;
export async function GET() { return html(homePage(HOME, await getCollection(), describe, MODE)); }
