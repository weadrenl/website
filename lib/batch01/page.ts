import { API } from '../catalog';
import { STORE_OPEN } from '../store';
import type { Mode } from './render';

export const MODE: Mode = { open: STORE_OPEN, api: new URL(API).origin, v: process.env.B01_ASSETS! };
export const html = (body: string) => new Response(body, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
